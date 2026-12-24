import {
  extractTopPlan,
  extractFrontProjection,
  extractSideProjection
} from "./blueprint-core.js";

function hexToRgb(hex) {
  return {
    r: (hex >> 16) & 255,
    g: (hex >> 8) & 255,
    b: hex & 255
  };
}

export class BlueprintPlanCanvas {
  constructor(canvasElement, { onInspectCell } = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext("2d");
    this.onInspectCell = onInspectCell || null;

    this.blueprint = null;
    this.view = "top"; // "top" | "front" | "side"
    this.targetY = 0;
    this.highlightStageIndex = -1;
    this.materialFilter = "all";
    this.zoom = 1;
    this.worldOffset = { x: 0, y: 0, z: 0 };

    this._lastProjection = null;
    this._cellMap = new Map();
    this._layout = { padLeft: 38, padTop: 28, cellSize: 12, width: 1, height: 1 };

    this._bindEvents();
  }

  _bindEvents() {
    const inspectAt = (event) => {
      if (!this._lastProjection || !this.blueprint) return;
      const rect = this.canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const { padLeft, padTop, cellSize, height } = this._layout;
      const col = Math.floor((px - padLeft) / cellSize);
      const row = Math.floor((py - padTop) / cellSize);
      const u = col;
      const v = this.view === "top" ? row : height - 1 - row;
      const cell = this._cellMap.get(`${u},${v}`);
      if (cell) {
        const section = this.blueprint.sections[cell.sectionIndex];
        const stage = this.blueprint.stages[cell.stageIndex];
        this.onInspectCell?.({
          ...cell,
          worldX: this.worldOffset.x + cell.x,
          worldY: this.worldOffset.y + cell.y,
          worldZ: this.worldOffset.z + cell.z,
          sectionName: section?.name || "—",
          stageTitle: stage?.title || "—"
        });
      }
    };

    this.canvas.addEventListener("pointermove", inspectAt);
    this.canvas.addEventListener("click", inspectAt);
  }

  setState(next) {
    Object.assign(this, next);
    this.render();
  }

  render() {
    if (!this.blueprint) return;
    let proj;
    if (this.view === "front") {
      proj = extractFrontProjection(this.blueprint);
    } else if (this.view === "side") {
      proj = extractSideProjection(this.blueprint);
    } else {
      proj = extractTopPlan(this.blueprint, this.targetY);
    }
    this._lastProjection = proj;

    this._cellMap.clear();
    for (const c of proj.cells) {
      const u = this.view === "top" ? c.x : c.u;
      const v = this.view === "top" ? c.z : c.v;
      this._cellMap.set(`${u},${v}`, c);
    }

    const parentW = Math.max(280, this.canvas.parentElement?.clientWidth || 340);
    const padLeft = 40;
    const padRight = 18;
    const padTop = 30;
    const padBottom = 30;

    const baseCell = Math.max(
      3,
      Math.min(26, Math.floor((parentW - padLeft - padRight) / Math.max(1, proj.width)))
    );
    const cellSize = Math.max(3, Math.round(baseCell * this.zoom));
    const cssW = Math.max(parentW, padLeft + proj.width * cellSize + padRight);
    const cssH = Math.max(220, padTop + proj.height * cellSize + padBottom);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;

    this._layout = { padLeft, padTop, cellSize, width: proj.width, height: proj.height };

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Blueprint grid dark background
    ctx.fillStyle = "#0e1510";
    ctx.fillRect(0, 0, cssW, cssH);

    // Coordinate grid background area
    ctx.fillStyle = "#131d16";
    ctx.fillRect(padLeft, padTop, proj.width * cellSize, proj.height * cellSize);

    // Grid lines (major every 8 blocks, minor every 1 block if cellSize >= 7)
    const minorStep = cellSize >= 7 ? 1 : cellSize >= 4 ? 2 : 4;
    ctx.lineWidth = 1;
    for (let x = 0; x <= proj.width; x += minorStep) {
      const px = padLeft + x * cellSize + 0.5;
      ctx.strokeStyle = x % 8 === 0 ? "rgba(139,212,91,0.22)" : "rgba(255,255,255,0.05)";
      ctx.beginPath();
      ctx.moveTo(px, padTop);
      ctx.lineTo(px, padTop + proj.height * cellSize);
      ctx.stroke();
    }
    for (let y = 0; y <= proj.height; y += minorStep) {
      const py = padTop + y * cellSize + 0.5;
      ctx.strokeStyle = y % 8 === 0 ? "rgba(139,212,91,0.22)" : "rgba(255,255,255,0.05)";
      ctx.beginPath();
      ctx.moveTo(padLeft, py);
      ctx.lineTo(padLeft + proj.width * cellSize, py);
      ctx.stroke();
    }

    // Draw every block cell directly from compiled model data
    for (const c of proj.cells) {
      const u = this.view === "top" ? c.x : c.u;
      const v = this.view === "top" ? c.z : c.v;
      const screenX = padLeft + u * cellSize;
      const screenY = this.view === "top"
        ? padTop + v * cellSize
        : padTop + (proj.height - 1 - v) * cellSize;

      const isStageHighlight =
        this.highlightStageIndex >= 0 && c.stageIndex === this.highlightStageIndex;
      const isMatMatch = this.materialFilter === "all" || c.material === this.materialFilter;

      const { r, g, b } = hexToRgb(c.color);
      let alpha = 1;
      if (this.materialFilter !== "all" && !isMatMatch) alpha = 0.16;
      else if (this.highlightStageIndex >= 0 && !isStageHighlight) alpha = 0.34;
      else if (c.transparent) alpha = 0.72;

      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.fillRect(screenX + 0.5, screenY + 0.5, Math.max(1, cellSize - 1), Math.max(1, cellSize - 1));

      if (isStageHighlight && cellSize >= 5) {
        ctx.strokeStyle = "#b3ec7b";
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX + 0.5, screenY + 0.5, cellSize - 1, cellSize - 1);
      }

      // Architectural symbol cues when zoomed in enough
      if (cellSize >= 9 && isMatMatch) {
        if (c.material === "oak_door") {
          ctx.strokeStyle = "#ffdf85";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(screenX + 2, screenY + 2, cellSize - 4, cellSize - 4);
        } else if (c.transparent) {
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.moveTo(screenX + 1, screenY + cellSize - 1);
          ctx.lineTo(screenX + cellSize - 1, screenY + 1);
          ctx.stroke();
        }
      }
    }

    // Axis rulers & coordinate labels
    ctx.fillStyle = "#9eaa9f";
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    const tickStepX = proj.width > 80 ? 16 : proj.width > 32 ? 8 : proj.width > 16 ? 4 : 2;
    const tickStepY = proj.height > 60 ? 16 : proj.height > 28 ? 8 : proj.height > 14 ? 4 : 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (let x = 0; x < proj.width; x += tickStepX) {
      ctx.fillText(String(x), padLeft + x * cellSize + cellSize / 2, padTop - 6);
    }
    ctx.fillText(String(proj.width - 1), padLeft + (proj.width - 1) * cellSize + cellSize / 2, padTop - 6);

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let v = 0; v < proj.height; v += tickStepY) {
      const sy = this.view === "top"
        ? padTop + v * cellSize + cellSize / 2
        : padTop + (proj.height - 1 - v) * cellSize + cellSize / 2;
      ctx.fillText(String(v), padLeft - 6, sy);
    }

    // Axis legend & origin indicator
    ctx.fillStyle = "#8bd45b";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const axisLabel =
      this.view === "top"
        ? `План сверху (Y=${this.targetY}) · Ось X → (0..${proj.width - 1}) · Ось Z ↓ (0..${proj.height - 1}) · 1 кл. = 1 бл.`
        : this.view === "front"
          ? `Вид спереди (+Z) · Ширина X (0..${proj.width - 1}) × Высота Y (0..${proj.height - 1})`
          : `Вид сбоку (+X) · Глубина Z (0..${proj.width - 1}) × Высота Y (0..${proj.height - 1})`;
    ctx.fillText(axisLabel, padLeft, 6);

    // Highlight origin (0,0) on top plan
    if (this.view === "top") {
      ctx.strokeStyle = "#8bd45b";
      ctx.lineWidth = 2;
      ctx.strokeRect(padLeft, padTop, Math.max(6, cellSize), Math.max(6, cellSize));

      ctx.fillStyle = "#b3ec7b";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("Передняя сторона (+Z / Юг)", padLeft, cssH - 6);
    }
  }
}
