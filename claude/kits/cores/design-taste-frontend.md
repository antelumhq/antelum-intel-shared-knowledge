# House core: design-taste-frontend

- Upstream: `~/.claude/skills/design-taste-frontend/SKILL.md`
- SHA-256: `3b3b99bfa39a3c8872ac397be7944cfd8d2a7b80d752bfded6c96bb25d41cf5e`
- Digest date: 2026-10-21
- Read the full skill to build or redesign (scripts, flags, references).

House: the Antelum charter, or the client's brand on client work, fixes colours, type and mark: `--keep palette,type`, composition only from the draw. The bans still apply; a banned device the brand requires stays, is named in the report, and gets `--allow <rule>` for that rule only.

## Page or app screen

A page is read and scrolled (landing, product site, portfolio, event): the run below. An app screen is worked in (dashboard, admin, settings, inbox, editor): read `references/app-screens.md` whole and follow its run (`--app` on draw and inspect); quiet borders, small labels and repeated panels are normal there; gradients, glows, icons in tinted squares, rainbow charts and invented vanity numbers are not. A product site showing its app is a page; its fragments follow app rules inside, dealt once with the page's colours and type, built as real app pieces (real data that adds up, one finding stated), cropped like a picture, never grey bars or lorem numbers. A mixed request gets two runs with one shared palette and typeface.

## The direction picker (steps 1 to 5)

1. **Inventory.** Find what is real: subject, audience, the one action, stack, brand, and what imagery exists; never plan around pictures you lack. If vague, state your reading in one line; ask only when a missing fact blocks the work. List 8 to 12 things only this client has (name, street, numbers, constraint, materials, rituals, printed things).
2. **Argument.** One line per section, claim with proof; delete any section without a claim.
3. **Draw.** Deal three directions; choose the one whose composition can carry something only this client has, never the most familiar, and write why; deal the full sheet. Adopt it, never blended with your usual layout. Redraw a slot only for a stated reason (brand constraint, missing asset), never for comfort; record every redraw. A dealt section that cannot hold the real content is swapped for an alternative, never bent. A palette that fights the subject's material is redrawn once; if the subject has its own colours, keep the dealt proportions, take its colours, and say so.
4. **Idea.** Fill both blanks first, the first from the inventory, never the category: "On this page, [something that belongs to the subject] becomes [the device the direction calls for]." Sources: output, object or shape, name, place, ritual, artefact, opposite. Competitor test: if the nearest competitor fits the sentence, the idea belongs to the category. "Clean and modern" is not an idea. Add **one live thing** from the idea: real content, works with a thumb, plain fallback without script, never blocks reading, one thing only, built with the page. Scroll scenes show the inventory, never anyone's pictures.
5. **Words.** Full copy deck before markup. Every headline two lines or fewer at every width (about 32 characters is safe). One supporting sentence 32 to 48 px under it, shown with it, never docked at the foot of the screen or held back by animation; it says plainly what the thing is when the headline is a name or figure of speech. One primary action named for what it does, a real button on the first screen. The first screen answers the first question in large type: an event's what, when and where (dates at headline or second size); a product's what and cost or job; a person's who and what. Each section the visitor came for has a heading and a nav place. Write the full content; thin sections lose. Sample details are allowed and listed; proof is never invented (customers, quotes, reviews, press, logos, statistics).

## Build and gates (steps 6 to 10)

- Still first: a page that needs animation to look finished is not finished. Tokens only downstream; the hero exactly as the blueprint at desktop and phone; each section keeps its blueprint's geometry with this subject; neighbours never share a layout; the idea reaches every section, pricing, FAQ and footer included.
- Imagery order: the project's own; generated; real pictures of the subject's world from open collections (searched by inventory item, kept out of `--have`, commercial licences, looked at, used large, downloaded, credited, never shown as the client's own product, room, dish, person or team); drawn in code from the subject in one flat language in the palette's colours; dealt generic photos only where honestly generic; type and colour alone. Software shows its own interface built in HTML; a product without photos is drawn among real pictures of its world, never a fake product shot. Own footage or product pictures take about 40% or more of the first screen. No sentence about where pictures come from; captions say what a picture is, credits sit small in the footer. Invented portfolio work is drawn as finished stills, never pictograms. Floor: four real pictures, usually six to twelve (software's interface crops count; SVG drawings do not). One moving picture wherever an honest clip exists (muted loop, poster).
- Scroll scenes and whole-screen moves (colour by chapter, pinned story) are composition: built in step 6, seen in every look round; a scene that never starts or rests on desktop fails.
- Fullness: each desktop screen is a poster with one dominant thing; two near-empty screens fail. Running text in full ink at 16 px or more; grey only for secondary notes.
- States: real links and buttons, visible focus, alt text, a phone layout of its own.
- Gate: `lint.mjs`, then `inspect.mjs` at 1440, 768 and 390 (plus `scenes.mjs` with scenes). Fix every FAIL; a WARN is wrong unless defensible to a designer in one sentence; never argue with or hide from the meter. Open it from the file system once if it must work there.
- Look: open every screenshot, write a critique in the `references/critique.md` format each round (fourteen passes, weighted score, caps), fix the top three, inspect again; three rounds at most. A problem visible in a screenshot is real.
- Move (required): one signature move; per-section entrances for heading, text, picture, staggered 60 to 90 ms, rising 16 to 32 px with opacity, once, never one fade per block, never content left hidden if script fails; press, hover and focus feedback on every control; one moving picture. Eight elements must move (warn under sixteen). Transform and opacity only; reduced motion keeps content and drops travel. Then inspect again and check every screenshot for content that failed to appear.
- Report only when: 0 FAIL at all three widths on the final page; every screenshot opened after the last change; `scenes.mjs` clean on the final page with every sheet read (desktop, phone, reduced motion); a stranger names the page and its action in five seconds; every section headed, margins equal, nothing empty. Report direction and seed, redraws, idea, live thing, scores and shortfalls, each found picture and clip's title, creator, licence, source and credit place, stand-ins and sample content to replace. Never claim a check you did not run.

## Bans (the inspector measures them)

| Ban | Instead |
| --- | --- |
| A headline over two lines at any width (`h1` to `h6` and the first-screen main line) | Cut words, widen the measure, size last |
| No title in the one `h1` on the first screen; a section without a heading | Say what this is |
| Unequal outer margins; a section huddled on one side; text against the screen edge | Close the void with a picture, column, list or figure |
| Blank stretches over about half a screen | The normal gap; one placed rest per page |
| A statement over 36 px desktop or 24 px phone, or over about 25 words or three lines | Else it is a headline; statements are `<p>` or `<blockquote>` |
| Eyebrows: a label or pill badge above a heading, a "New ·" chip | Put it in the heading or first sentence, or drop it |
| Monospace outside real code | The text face; tabular figures |
| Index numbering (01 / 02, (001), "Step 2") | Position, size or words; a real `<ol>` |
| Thin rules: hairlines, 1 px boxes, grid lines, crosshairs, crop marks | Space, a tone step, scale, a filled shape |
| Gradients on backgrounds, buttons or text | Flat colour or a photo; a neutral scrim under text on a photo is the one exception |
| Shadows on things at rest; glows | A tone step; shadows only on menus and dialogs |
| A yellow-cream ground with terracotta or rust; violet or indigo | The dealt palette |
| Tiny uppercase letter-spaced labels | Sentence case, readable size |
| Icon-topped feature cards; rows of identical cards | The dealt blueprint |
| Glass: backdrop blur, floating pill nav | A plain bar |
| Emoji, gradient blobs, decorative shapes, fake grey-bar dashboards | A real picture or interface fragment, or nothing |
| A styled accent word in a headline (italic, serif, colour, underline) | One face, one colour |
| More than two typefaces | The dealt type system, usually one |

Exempt: real code in `<pre>`/`<code>`, real tables and form fields, an interface fragment whose root carries `data-ui`. Space left by removed ornament is filled with scale, full content, a picture made for this subject or a flat colour field, never another ornament; substance is half the job, never traded for restraint.

## Laws

- Type: two or three sizes do the work, one very large, one small, nothing in between; five sizes at most. Display tracking -0.02 to -0.05em, leading 0.85 to 1.05; text 16 to 20 px, leading 1.45 to 1.6, 45 to 75 characters. Left-aligned; centre one moment at most.
- Space: one grid, one pair of tight margins (16 to 32 px); large things run to the edges; two or three shared left edges; asymmetry inside the grid, never the frame; section gaps (120 to 240 px on desktop) clearly larger than inner gaps; text in one half means the other half holds something; no section a card grid.
- Colour: one ground, one ink, one accent (the action and perhaps one more thing); surfaces split by a tone step, never a line or shadow; a section may change the whole field; nothing fades into anything.
- Imagery: one dominant image beats six small; same crops and treatment, square corners unless the direction says otherwise; no image beats a placeholder, icon or abstract shape; nothing lies over a headline or statement.
- Components: flat buttons, one fill, square or fully round decided once (never the 9 to 16 px soft radius); nav is a wordmark, three to five links and one action, no bar chrome; the footer is a designed close, never a sitemap.

## Special cases

- Review, restyle or redesign: record the before (inspect into its own folder, `--app` for app screens; lint; read the code and what must survive). A review stops there: critique the before screenshots, findings with the inspector's measurements, and the three changes that would move the page most. Keep the stack, content and what works (no framework or styling migration; check dependencies before adding). A restyle keeps the layout and takes type, colour and components from a dealt direction; a redesign rebuilds sections from blueprints inside the existing components; both continue from step 2 with the real content. Order: type, colour, frame, states (hover, focus, loading, empty, error), then stock components. Prove it: inspect the after, compare at every width, click every link, form and menu that worked, report both measurements side by side.
- A component or section: skip the draw unless no direction exists; match the surroundings; bans and laws apply; still inspect.
- No checkout or backend: the button goes to the real destination, else a filled `mailto:` or `#checkout` flagged in the report. Never fake a payment form.
- No Chrome or Node 22: lint, screenshot with any tool, critique, say the inspector did not run. No network: draw the pictures, say so.
