#!/bin/bash
# Restore the video toolkit on a fresh machine: python deps, Kokoro voice models, Mixkit SFX.
set -e
pip install -q kokoro-onnx soundfile librosa scipy
mkdir -p ~/media/models ~/media/sfx_dl
cd ~/media/models
[ -f kokoro-v1.0.onnx ] || curl -sSL -o kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -f voices-v1.0.bin ] || curl -sSL -o voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd ~/media/sfx_dl
for p in pop_2356 whoosh_1485 typewriter_1125 hit_2073 typewriter_1119 ding_1743 explosion_1343; do id=${p#*_}; [ -f ${p}-preview.mp3 ] || curl -sSL -o ${p}-preview.mp3 https://assets.mixkit.co/active_storage/sfx/$id/$id-preview.mp3; done
echo toolkit ready
