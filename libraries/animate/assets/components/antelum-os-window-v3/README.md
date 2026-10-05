# Antelum OS window v3 (N-0014 round 7)

Supersedes `antelum-os-window` for new films (v1 stays for rounds 4 and 5). Four screens in the fictional Northwind Studio, pure SVG: Board (Operations), Agents (Support), Ask (Stock), Reports (Projects). New: a team header and a result pill per screen ("Ticket closed", "5 emails sorted", "Source: Stock sheet", "Report ready"), readable email subjects with tags, a numbered dial (50 to 62%), "Project completion %" bars, `open` (draws open from the seam), `handoff` (a paper card arrives and becomes the board ticket) and `cues` in element-local seconds so a voice-over drives each action.

- Global `window.AntelumOsWindow`, `create({container,width,height,config}) -> {renderAt,setConfig,resize,dispose,layout}`. Pure function of t; no timers, random or network.
- Charter: flat fills, 1 px hairlines, no glow or gradient; demo numbers fictional (ILLUSTRATIVE tag).
