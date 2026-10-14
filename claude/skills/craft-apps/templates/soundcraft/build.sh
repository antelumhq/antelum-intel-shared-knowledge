#!/bin/sh
# Builds antelum-session.scraft: 48 kHz 24-bit session, tracks Voice / Bed / Effects / Logo, the brand bed on Bed
# at -8 dB under the voice, the short audio logo on Logo. Targets: -14 LUFS integrated, true peak <= -1 dBTP
# (brand kit sound/loudness-and-web.md). Source audio comes from the brand kit and is referenced, not copied.
set -e
soundcraft-cli run --cmd 'setup.session={"bit_depth":"24","name":"Antelum"}'   --cmd 'track.new={"name":"Voice","format":"mono"}'   --cmd 'track.new={"name":"Bed","format":"stereo"}'   --cmd 'track.new={"name":"Effects","format":"stereo"}'   --cmd 'track.new={"name":"Logo","format":"stereo"}'   --cmd 'file.import_audio={"path":"C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/sound/music/antelum-bed-120bpm-e-loop.wav","track":"Bed"}'   --cmd 'file.import_audio={"path":"C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/sound/logo/antelum-audio-logo-short.wav","track":"Logo"}'   --cmd 'mix.volume={"tracks":["Bed"],"db":-8}'   --bounce antelum-session-test.wav --save antelum-session.scraft --inspect
