// Antelum brand template for EffectCraft. Source: antelum-tokens.json (brand kit DESIGN.md v1.1).
// Usage: effectcraft-cli script antelum-brand.jsx --empty --save-as out.ecproj
// Build on it: copy the file, edit the TITLE and SUB strings, keep the tokens.
var B = {
  ink: [0.0078, 0.0824, 0.1608], navy: [0.0431, 0.1765, 0.3098], white: [1, 1, 1],
  beam: [0.0471, 0.5686, 0.9647], sky: [0.4353, 0.7647, 0.9686], muted: [0.6627, 0.7608, 0.8549],
  fontDisplay: "Outfit", fontText: "IBM Plex Sans",
  fast: 0.18, reveal: 0.30, scene: 0.40, count: 0.50, draw: 0.90, travel: 8
};
var TITLE = "Before the light";
var SUB = "Antelum";
var W = 1920, H = 1080, FPS = 30, DUR = 4;

var comp = app.project.items.addComp("Main", W, H, 1, DUR, FPS);
var ground = comp.layers.addSolid(B.ink, "Ground", W, H, 1);

// text helper: left-aligned type on the 96 px section grid, never centred on a gradient
function addType(text, name, font, style, size, color, x, y) {
  var l = comp.layers.addText(text);
  l.name = name;
  var d = l.text.sourceText.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.fontStyle = style;
  l.text.sourceText.setValue(d);
  // text anchors on its centre: shift by half the measured width so x is the left edge
  var r = l.sourceRectAtTime(0, false);
  l.transform.position.setValue([x + r.width / 2, y]);
  return l;
}

// reveal: slide up 8 px while opacity rises; ease keys in two distinct steps, not a plain fade
function reveal(layer, t0, travel) {
  var p = layer.transform.position, o = layer.transform.opacity;
  var v = p.value;
  p.setValueAtTime(t0, [v[0], v[1] + travel]);
  p.setValueAtTime(t0 + B.reveal, [v[0], v[1]]);
  o.setValueAtTime(t0, 0);
  o.setValueAtTime(t0 + B.reveal, 100);
}

var eyebrow = addType(SUB.toUpperCase(), "Eyebrow", B.fontText, "SemiBold", 28, B.sky, 96, 420);
var title = addType(TITLE, "Title", B.fontDisplay, "Medium", 144, B.white, 96, 580);
reveal(eyebrow, 0.2, B.travel);
reveal(title, 0.5, B.travel * 3);

// draw-on rule in beam blue, 900 ms
var rule = comp.layers.addSolid(B.beam, "Rule", 560, 6, 1);
rule.transform.anchorPoint.setValue([0, 3]);
rule.transform.position.setValue([96, 660]);
rule.transform.scale.setValueAtTime(1.0, [0, 100]);
rule.transform.scale.setValueAtTime(1.0 + B.draw, [100, 100]);
"template built: " + comp.layers.length + " layers";
