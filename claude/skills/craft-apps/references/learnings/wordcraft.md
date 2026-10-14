# Wordcraft learnings

Updated: 2026-10-08

- 0.3.0: `commands --json` labels are garbled on Windows (UTF-8 read as cp1252); match on ids.
- 0.3.0: set Heading and Normal with `styles.modify` using `{"chr":{"font","size","color":{"Rgb":[r,g,b]}},"para":{...}}`; apply with `para.style {"style":"Title"}`.
