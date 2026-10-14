#!/bin/sh
# Builds antelum-master.pptx: theme colours and fonts from the brand tokens, paper ground, title / content / section slides.
# Tokens: ../antelum-tokens.json. Run: sh build.sh
set -e
deckcraft-cli run \
  --cmd 'file.new={"blank":true}' \
  --cmd 'design.colors={"colors":{"dk1":"#021529","lt1":"#FFFFFF","dk2":"#0B2D4F","lt2":"#F7F7F7","accent1":"#006BC7","accent2":"#0C91F6","accent3":"#6FC3F7","accent4":"#4A5B70","accent5":"#F0C987","accent6":"#176B4B","hlink":"#006BC7","folHlink":"#4A5B70"}}' \
  --cmd 'design.fonts={"major":"Outfit","minor":"IBM Plex Sans"}' \
  --cmd 'slide.new={"layout":"title"}' \
  --cmd 'text.set={"id":258,"text":"Before the light"}' \
  --cmd 'text.set={"id":259,"text":"Antelum"}' \
  --cmd 'slide.new={"layout":"titleAndContent"}' \
  --cmd 'slide.new={"layout":"sectionHeader"}' \
  --cmd 'design.background={"color":"#F7F7F7","all":true,"index":0}' \
  --save antelum-master.pptx
deckcraft-cli render antelum-master.pptx --all previews
cp previews/slide-01.png antelum-master-preview.png
