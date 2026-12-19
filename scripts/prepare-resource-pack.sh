#!/usr/bin/env bash
set -euo pipefail

PACK_URL="https://github.com/arogorn993-hue/VanillaHD-Mosaic/releases/download/v1.0.1/VanillaHDMosaic-256-max.zip"
PACK_SHA256="4b7afed00901ea88dbcd0b538079bede503d9c0624cfb6bafd98035d38c11ea1"
WORK_DIR="${RUNNER_TEMP:-/tmp}/vanillahd-mosaic"
ZIP_PATH="$WORK_DIR/VanillaHDMosaic-256-max.zip"
EXTRACT_DIR="$WORK_DIR/extracted"
DEST="resource-pack"

rm -rf "$WORK_DIR" "$DEST"
mkdir -p "$EXTRACT_DIR" "$DEST"

echo "Downloading pinned VanillaHD Mosaic 256-max release..."
curl --fail --location --retry 3 --retry-delay 2 "$PACK_URL" -o "$ZIP_PATH"
echo "$PACK_SHA256  $ZIP_PATH" | sha256sum --check -

echo "Extracting full resource pack..."
unzip -q "$ZIP_PATH" -d "$EXTRACT_DIR"

TEXTURE_ROOT="$(find "$EXTRACT_DIR" -type d -path '*/assets/minecraft/textures' -print -quit)"
if [[ -z "$TEXTURE_ROOT" ]]; then
  echo "::error::Expected assets/minecraft/textures directory was not found in the archive."
  find "$EXTRACT_DIR" -maxdepth 4 -type d | head -80
  exit 1
fi

ASSETS_ROOT="${TEXTURE_ROOT%/minecraft/textures}"
cp -a "$ASSETS_ROOT" "$DEST/"
PACK_ROOT="$(dirname "$ASSETS_ROOT")"
for file in pack.mcmeta pack.png; do
  if [[ -f "$PACK_ROOT/$file" ]]; then cp "$PACK_ROOT/$file" "$DEST/"; fi
done

# Keep the exact upstream Apache-2.0 license and NOTICE beside redistributed assets.
cp "licenses/VanillaHD-Mosaic-LICENSE.txt" "$DEST/UPSTREAM-LICENSE.txt"
cp "licenses/VanillaHD-Mosaic-NOTICE.txt" "$DEST/UPSTREAM-NOTICE.txt"

test -d "$DEST/assets/minecraft/textures"
echo "Full resource pack extracted:"
find "$DEST/assets/minecraft/textures" -type f | wc -l
du -sh "$DEST"
