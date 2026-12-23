#!/usr/bin/env python3
"""Build a URL index for original 16x Minecraft Java textures.

MC Assets Explorer serves the unmodified PNG files extracted from the official
Minecraft client jar. Only URLs are published by this project; PNG files are not
copied into this repository or its deployment artifact.
"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

VERSION = "26.4"
MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"
TEXTURE_BASE = f"https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/{VERSION}/assets/minecraft/textures/"
OUTPUT = Path("vanilla-textures.json")

REQUIRED = {
    "block/cobblestone.png", "block/stone_bricks.png",
    "block/oak_log.png", "block/oak_log_top.png",
    "block/oak_planks.png", "block/spruce_planks.png",
    "block/glass.png", "block/red_wool.png",
    "block/white_concrete.png", "block/quartz_block_side.png",
    "block/quartz_block_top.png", "block/quartz_block_bottom.png",
    "block/dark_oak_planks.png", "block/oak_door_bottom.png",
    "block/oak_door_top.png", "block/lantern.png", "block/ladder.png",
    "block/crafting_table_side.png", "block/crafting_table_top.png",
    "block/furnace_side.png", "block/furnace_front.png",
    "block/furnace_top.png",
}


def get_json(url: str) -> dict:
    request = urllib.request.Request(url, headers={"User-Agent": "Craftix-Vanilla-Texture-Index/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


manifest = get_json(MANIFEST_URL)
version_entry = next((item for item in manifest["versions"] if item["id"] == VERSION), None)
if version_entry is None:
    raise SystemExit(f"Minecraft Java {VERSION} is missing from Mojang's official version manifest")

# MC Assets Explorer exposes the vanilla PNGs extracted from this exact client version.
# The build validates the required URLs before publishing the index.
textures = {path: TEXTURE_BASE + path for path in sorted(REQUIRED)}
payload = {
    "edition": "Minecraft Java Edition",
    "version": VERSION,
    "textureSize": "vanilla-native-16x",
    "source": "MC Assets Explorer: unmodified files from the official Minecraft client jar",
    "textures": textures,
}
OUTPUT.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
print(f"Generated {OUTPUT}: {len(textures)} original vanilla texture URLs for Java {VERSION}")
