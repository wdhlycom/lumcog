#!/usr/bin/env bash
# 并发擦除 sketch 目录下所有 png 的水印
set -u
TOKEN="$1"
DIR="C:/Users/Holive Hu/Desktop/lumcog/.image-src/sketch"
SCRIPT="C:/Program Files/WorkBuddy/resources/app.asar.unpacked/resources/plugins/workbuddy-builtin/skills/buddy-image-processing/scripts/buddy-image-processing.py"
mkdir -p "$DIR/clean"

for f in "$DIR"/*.png; do
  case "$f" in *_s.jpg|*_clean*) continue;; esac
  [ -e "$f" ] || continue
  python "$SCRIPT" image-edit --operation erase \
    --image-file "$f" \
    --prompt "Remove the watermark text in the bottom-right corner" \
    --token "$TOKEN" > "$DIR/$(basename "$f" .png).log" 2>&1 &
done
wait
echo "==== 结果 ===="
grep -h '"path"' "$DIR"/*.log 2>/dev/null | sed 's/.*: "//;s/".*//' 
