#!/bin/sh
# Builds antelum-card-1920x1080.pcraft: ink ground, navy card, brand swatch strip, Outfit/IBM Plex type styles,
# and the "Antelum card" layer style preset. Tokens: ../antelum-tokens.json. Run: sh build.sh
set -e
photocraft-cli run --new '{"width":1920,"height":1080,"background":"#021529"}' \
  --cmd shape.create --params '{"kind":"roundedRect","rect":[96,96,1728,888],"radii":12,"name":"Card","fill":"#0B2D4F"}' \
  --cmd type.paragraphStyle.new --params '{"name":"Antelum Display","fromSelection":false,"attrs":{"font":"Outfit","size":96,"color":"#FFFFFF","align":"left"}}' \
  --cmd type.paragraphStyle.new --params '{"name":"Antelum Body","fromSelection":false,"attrs":{"font":"IBM Plex Sans","size":34,"color":"#A9C2DA","align":"left"}}' \
  --cmd type.paragraphStyle.new --params '{"name":"Antelum Eyebrow","fromSelection":false,"attrs":{"font":"IBM Plex Sans","size":24,"color":"#6FC3F7","align":"left"}}' \
  --cmd type.create --params '{"x":160,"y":300,"text":"ANTELUM","name":"Eyebrow","font":"IBM Plex Sans","fontStyle":"SemiBold","size":24,"color":"#6FC3F7"}' \
  --cmd type.create --params '{"x":160,"y":440,"text":"Before the light","name":"Title","font":"Outfit","fontStyle":"Medium","size":96,"color":"#FFFFFF"}' \
  --cmd type.create --params '{"x":160,"y":520,"text":"Replace this line with the supporting sentence.","name":"Body","font":"IBM Plex Sans","size":34,"color":"#A9C2DA"}' \
  --cmd shape.create --params '{"kind":"rect","rect":[160,560,560,6],"name":"Rule","fill":"#0C91F6"}' \
  --out antelum-card-1920x1080.pcraft
photocraft-cli convert antelum-card-1920x1080.pcraft antelum-card-preview.png
