---
name: client-discovery
description: "Research a prospective client before a proposal: frame the need, measure their current site and tools, map 5-8 peers, list gaps by practice. Writes the client's discovery brief and facts file. Triggers: \"discovery\", \"research this client\"."
---

# Client discovery

Turns a client's name, website and first message into the facts a proposal needs. It feeds `antelum-proposal`: the measured numbers go into "Le problème", the peers and gaps into "Ce que vous recevez" and "Pourquoi nous".

Adapted from the RoboNuggets market-research-brief flow (pick niche, find competitors, analyse positioning, write report), refocused on one client and on what Antelum can deliver.

## Input

- Client name, website or social pages, and what they asked for, in the owner's words.
- Anything the owner already knows: sector, city, size, budget signal, deadline.

If the website is missing, ask for it before starting. Nothing else blocks the work.

## Steps

### 1. Frame the need

Write three lines: who the client is (sector, city, size), what they asked for, and the question this discovery must answer (for example "is a new site enough, or do they need booking and a CRM?"). Keep the client's own words for the request.

### 2. Measure what exists

Every claim here is measured, and the brief says how.

- **Website**: load time and Core Web Vitals on mobile (`core-web-vitals`), how it looks at 375px (screenshot), broken links, missing pages, contact paths, languages, SEO basics (`seo-audit`). Note the platform it runs on.
- **Presence**: Google Business profile, reviews count and average, social accounts and last post date.
- **Tools in view**: booking, payment, forms, newsletter, analytics. Only what is visible from outside.

Record each fact with its value, the tool or page it came from and the date.

### 3. Map the peers

Find 5 to 8 businesses the client's customers would compare them with: same sector, same city or region first, then one or two leaders in the country.

For each: name, URL, one-line positioning, what their site does that the client's does not (booking, prices shown, languages, speed). Put them on a short table, not a grid image.

### 4. Gaps and opportunities

List what the client lacks compared with the peers and with their own goal, and map each gap to the practice that closes it: design, UI/UX, web, data, cloud, architecture, AI, content. Use `C:/antelumhq/antelum-intel-shared-knowledge/claude/PRACTICES.md` for the practices.

Rank gaps by the client's benefit, not by what is easiest to sell. Mark which gaps the public Antelum offer covers today. A gap outside that offer is noted for the owner, never put in the proposal without the owner's yes.

### 5. Write it down

In `C:/antelumhq/antelum-website/docs/clients/<client>/`:

- `discovery.md`: the brief. Sections: Le besoin, Ce qui existe (measured), Les pairs, Les écarts, Questions pour le client, Sources. French, short, tables where they help.
- `project-knowledge.md`: append the measured facts and the peers, dated, with sources. Create the file if it is new.

Then tell the owner the three findings that matter most and the questions to ask the client.

## Rules

- Public sources only. Never log in to a client's account, never submit a form on their site, never contact them.
- Every number comes with how and when it was measured. No estimate dressed as a measurement.
- Nothing from another client's folder. Peers are named from public pages only.
- The brief is internal: it stays in the client folder, never on the ring or the public site.
- Run `humanizer` then `stop-slop` on `discovery.md`.
- Hand off to `antelum-proposal` only after the owner has read the brief and set the scope and price.
