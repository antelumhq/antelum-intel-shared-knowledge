#!/bin/sh
# Builds antelum-template.dxf: metric drawing with named layers (outline, dimensions, text, hidden, construction)
# and a sheet frame. Layer colours are AutoCAD colour indexes; the brand blues map to 5 (blue) and 4 (cyan).
set -e
cadcraft-cli run --metric \
  --cmd 'layer.new {"name":"ANT-OUTLINE","color":7,"lineweight":0.35}' \
  --cmd 'layer.new {"name":"ANT-DIM","color":5,"lineweight":0.18}' \
  --cmd 'layer.new {"name":"ANT-TEXT","color":4,"lineweight":0.18}' \
  --cmd 'layer.new {"name":"ANT-HIDDEN","color":8,"lineweight":0.18}' \
  --cmd 'layer.new {"name":"ANT-CONSTRUCTION","color":9,"lineweight":0.09}' \
  --cmd 'layer.current {"name":"ANT-OUTLINE"}' \
  --script 'RECTANG\n0,0\n420,297\n' \
  --save antelum-template.dxf --export antelum-template-preview.png
