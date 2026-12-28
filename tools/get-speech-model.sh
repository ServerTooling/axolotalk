#!/usr/bin/env bash
# Downloads the small Spanish speech model (Vosk, Apache 2.0) and packs it the way the speaking game loads it.
# Usage: tools/get-speech-model.sh [folder], which gets es-0.42.tar.gz. The default is speech/.
set -euo pipefail
OUT=$(realpath -m "${1:-$(dirname "$0")/../speech}"); NAME=vosk-model-small-es-0.42
mkdir -p "$OUT"; T=$(mktemp -d); cd "$T"
curl -fsSL --retry 3 -o m.zip "https://alphacephei.com/vosk/models/$NAME.zip"
echo "09b239888f633ef2f0b4e09736e3d9936acfd810bc65d53fad45261762c6511f  m.zip" | sha256sum -c
unzip -q m.zip && mv "$NAME" model && tar czf "$OUT/es-0.42.tar.gz" model
ls -l "$OUT/es-0.42.tar.gz"
