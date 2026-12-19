#!/usr/bin/env bash
set -uo pipefail
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
COCOS_BIN="/Applications/Cocos/Creator/3.8.3/CocosCreator.app/Contents/MacOS/CocosCreator"
START_SCENE_UUID="b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e"

echo "[hulu-bao] Building WeChat Mini Game via Cocos Creator 3.8.3..."
"$COCOS_BIN" \
  --project "$PROJECT_DIR" \
  --build "platform=wechatgame;debug=true;sourceMaps=true;outputName=wechatgame;startScene=${START_SCENE_UUID};md5Cache=false"
CODE=$?
echo "[hulu-bao] Cocos Creator exit code: $CODE (36 = build succeeded)"
if [ "$CODE" -eq 36 ] || [ "$CODE" -eq 0 ]; then
  echo "[hulu-bao] Output ready at: $PROJECT_DIR/build/wechatgame"
  exit 0
fi
exit "$CODE"
