#!/usr/bin/env python3
"""Resolve official Minecraft Java vanilla block textures without redistributing game files.

The generated JSON contains only asset names and Mojang CDN URLs. PNG bytes remain
hosted by Mojang at resources.download.minecraft.net.
"""
from __future__ import annotations

import hashlib
import json
import urllib.request
from pathlib import Path

VERSION = "26.4.1"
MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"
ASSET_BASE = "https://resources.download.minecraft.net/"
OUTPUT = Path("vanilla-textures.json")

REQUIRED = {
    "block/cobblestone.png",
    "block/stone_bricks.png",
    "block/oak_log.png",
    "block/oak_log_top.png",
    "block/oak_planks.png",
    "block/spruce_planks.png",
    "block/glass.png",
    "block/red_wool.png",
    "block/white_concrete.png",
    "block/quartz_block_side.png",
    "block/quartz_block_top.png",
    "block/quartz_block_bottom.png",
    "block/dark_oak_planks.png",
    "block/oak_door_bottom.png",
    "block/oak_door_top.png",
    "block/lantern.png",
    "block/ladder.png",
    "block/crafting_table_side.png",
    "block/crafting_table_top.png",
    "block/furnace_side.png",
    "block/furnace_front.png",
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

version_meta = get_json(version_entry["url"])
asset_index_meta = version_meta["assetIndex"]
asset_index = get_json(asset_index_meta["url"])

textures: dict[str, str] = {}
for asset_path, item in asset_index["objects"].items():
    prefix = "minecraft/textures/"
    if not asset_path.startswith(prefix):
        continue
    relative = asset_path[len(prefix):]
    if not relative.startswith("block/") or not relative.endswith(".png"):
        continue
    digest = item["hash"]
    textures[relative] = f"{ASSET_BASE}{digest[:2]}/{digest}"

missing = sorted(REQUIRED - textures.keys())
if missing:
    raise SystemExit("Required vanilla textures missing from official asset index: " + ", ".join(missing))

payload = {
    "edition": "Minecraft Java Edition",
    "version": VERSION,
    "assetIndex": asset_index_meta["id"],
    "source": "Mojang official asset index and resources.download.minecraft.net",
    "textureSize": "vanilla-native",
    "textures": textures,
}
OUTPUT.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
print(f"Generated {OUTPUT}: Minecraft Java {VERSION}, {len(textures)} official block textures")
print("No Minecraft PNG assets were copied or redistributed; the browser loads them from Mojang CDN.")
