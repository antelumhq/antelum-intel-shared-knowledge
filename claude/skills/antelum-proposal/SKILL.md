---
name: antelum-proposal
description: "Write an Antelum client proposal as a private web page (English by default) in the house format: En bref card, the problem with measured facts, price early, plan, what we need. Triggers: \"proposition\", \"proposal for\", \"devis\"."
---

Updated: 2026-10-04

# Antelum proposal

Turns a client brief into the proposal page Antelum sends: one private, unlinked web page in English (another language when the owner asks), in the Antelum charter. The reference is the accepted proposal kept in the website repo, which is the house format.

This skill writes proposals. It never changes Antelum's public offer, positioning or website.

## Sources

- Reference page: the accepted proposal at `C:/antelumhq/antelum-website/docs/clients/*/proposition/index.html`; if several exist, use the one the owner names. Copy its structure and CSS, never its content.
- Client folder: `C:/antelumhq/antelum-website/docs/clients/<client>/` holds `project-knowledge.md` (the facts), `client-notes.md` and an internal costing page. Create the folder for a new client.
- Charter: `antelum-design` and the brand kit `DESIGN.md`.
- Discovery: run `client-discovery` first. Its `discovery.md` gives the measured facts for "Le problème" and the peers and gaps behind "Ce que vous recevez".

## Structure

The page always follows this order. Section titles are numbered.

1. **Hero**: one sentence about the client's outcome, not about Antelum. Example: "Un nouveau site, à la hauteur de vos projets."
2. **En bref** card, first screen: four facts with a big value and a short label (Prix, Durée, the main deliverable count, Votre temps), then the table of contents, then the price again with the contact button.
3. **1 · Le problème**: measured facts as big numbers with one plain line each (load time, what is missing, what breaks on a phone). Say how each was measured. End with one sentence on why it has to change.
4. **2 · Ce que vous recevez**: the deliverables in plain words, five at most.
5. **3 · The scope in detail** (pages, screens, reports, whatever fits the project).
6. **4 · Le prix**: fixed price in the client's currency, with the euro equivalent if it differs. Say what is included and what is not.
7. **5 · Le planning**: weeks with steps, and the client's validation points marked.
8. **6 · Ce qu'il nous faut**: what the client provides, with dates.
9. **7 · Pourquoi nous**: three short reasons, all checkable. No invented references.
10. **8 · Après la mise en ligne**: support, handover, what the client owns.
11. **9 · Pour démarrer**: one action and the contact button.

## Rules

- English unless the owner asks otherwise; non-technical, short. Numerals, not words. Five items per list at most. No em dashes.
- The price shows early (in En bref) and in its own section. Prices appear only on this private page, never on antelum.com.
- Every number about the client's current situation is measured, and the page says how.
- No invented clients, testimonials or metrics. "Pourquoi nous" uses facts that can be checked.
- Do not describe internal methods, AI use or shared building blocks. Present the work as made for this client, as the website rules require.
- Costing stays internal, in the client folder's costing page, and never goes in the proposal.
- The URL is unguessable and not linked from anywhere.

## Workflow

1. Read the brief and `project-knowledge.md`. Write down the facts that still need measuring, then measure them (`chrome-devtools` or `core-web-vitals` for a site).
2. Draft the content in that order. Run `humanizer`, then `stop-slop`.
3. Build the page from the reference page's CSS and components, recoloured only through the Antelum tokens.
4. Check: the En bref card fits the first screen on a phone, there's no horizontal scroll at 390px, every number has a source, and no list has more than five items.
5. Put a copy on the Y5AM ring under `artifacts/work/` with its sidecar JSON. Deploy the client URL only when the owner asks.

## Lessons
