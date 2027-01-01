#!/bin/sh
# Rebuild the episode. Needs: python3 (edge-tts, numpy), ffmpeg, node with playwright + Chromium.
# Behind a TLS-inspecting proxy, set SSL_CERT_FILE to its CA bundle.
cd "$(dirname "$0")" && python3 build.py && node render.mjs
