#!/usr/bin/env bash
# Re-compress the 3D models in public/models with meshopt + WebP textures.
#
# Usage: npm run optimize:models -- path/to/source.glb [more.glb ...]
# Output replaces public/models/<name>.glb. Requires network access for npx.
#
# - Scene models (the room, the desk) keep their node structure because the
#   app assigns materials by node name, so only dedup + webp + meshopt run.
# - Logo models are additionally simplified, which shrank the Node.js logo
#   from 5.9 MB to 150 KB with no visible difference at card size.
set -euo pipefail

GT="npx --yes @gltf-transform/cli@4"
OUT_DIR="$(cd "$(dirname "$0")/.." && pwd)/public/models"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for src in "$@"; do
  name="$(basename "$src")"
  case "$name" in
    optimized-room.glb | computer-*.glb)
      $GT dedup "$src" "$TMP/a.glb"
      $GT webp "$TMP/a.glb" "$TMP/b.glb" || cp "$TMP/a.glb" "$TMP/b.glb"
      $GT meshopt "$TMP/b.glb" "$OUT_DIR/$name"
      ;;
    *)
      $GT optimize "$src" "$OUT_DIR/$name" \
        --compress meshopt --texture-compress webp --texture-size 512 \
        --simplify-ratio "${SIMPLIFY_RATIO:-0.35}" --simplify-error 0.0008
      ;;
  esac
  echo "optimized $name -> $(du -h "$OUT_DIR/$name" | cut -f1)"
done
