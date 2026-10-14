Updated: 2026-10-06

# Motion design system from a reference

A named, written set of movement rules, kept in a file, beats a prompt full of adjectives. Words
like snappy or premium mean something different to every reader, so the model guesses. A reference
removes the guess, the system file keeps what was learned, and every later piece points at the
file by name. Method adapted from the three-level guide at claudecodeclub.ai (see `resources.md`),
rebuilt on the house stack.

Applies to tiers M and L. Tier S skips it unless a system already exists for the brand, in which
case load it.

## Level 1: a bare brief, to read the model's taste

Run one brief with the format and topic only, and an instruction to ignore existing brand files.
Nothing may steer the run, or the test says nothing. Look at the main result and at any alternate
the tool offers, because alternates often show a direction nobody briefed.

Done when one line records what the model reached for unprompted (palette, ease, how text enters).
That line is the baseline the system gets measured against. A weak bare result is a missing system,
not a verdict on the model, so judge the model only after level 2.

Free: runs in code, no generation. Skip level 1 when a system for the brand already exists.

## Level 2: write the system from a reference

1. **Pick the reference.** One piece that does many things at once: several element types, several
   transitions, text animation, a clear rhythm. A reference with one trick yields a system with one
   trick. Sources: the owner's Pinterest board y5os-refs (`tools/pinterest-refs.mjs` reads its public
   feed into Refs; never the profile feed), the `antelum-design` library, the revid.ai gallery, awwwards,
   the owner's own picks. Save it to Refs first (`queue.txt`, `y5-register-work.mjs`).
2. **Extract.** Use the frame-sheet steps in `reference-grammar.md`. Then write the system file
   with the template below. One instruction does the job: create a motion design system from this
   reference, in this template, mapped to the brand kit.
3. **Name it.** Two or three words that say what the movement does. A name lets a later prompt say
   "use <name>" in place of a paragraph.
4. **Map to the brand kit.** Every ease, hold and bind comes from `motion/style-guide.md`, and every value (colour, duration, ease with its GSAP name and its CSS curve) from the one token file,
   `antelum-brand-kit/tokens/antelum.tokens.json` (built to `tokens/dist/`; `node tokens/check.mjs` lists any copy that has drifted). Cite a token by name; never retype a value. Where the
   reference breaks a brand ban (overshoot, glow, crossfade), record it under Dropped and use the
   brand rule. Take grammar only, never content, logos or characters.
5. **Read and edit the rules.** Read each rule as a person. Cut or change what you disagree with
   now, while a change costs nothing.
6. **Test the rules in code, free.** Build a small demo per rule in HyperFrames or GSAP (a paused
   timeline seeked by time): one entrance, one exit, each transition, one text entry, one camera
   move. Render it as a separate piece next to the bare-brief result so the two compare. Watch the
   motion; a curve name on a page and a curve on screen feel different. Check the Open Animate
   presets (`open-animate` cookbook) and name those that match each rule, as grammar only.
7. **Decide.** Missing a rule the system could hold (pacing across a whole piece, density): add it
   and re-run. Missing real camera work, rendered texture or footage: go to level 3.

Done when the file is saved, every rule has a passing demo, and the demo sits beside the baseline.

### System file template

Save as `<brand>/motion/systems/<name>.md`. Antelum's folder:
`C:/antelumhq/antelum-website/antelum-graphic-identity-kit/antelum-brand-kit/motion/systems/`.

| Section | Holds |
|---|---|
| Name and source | Name, reference (title, link, Refs id), date, what was taken |
| Rhythm and holds | Beat length, shot length range, hold time per word count (words / 3 s), cut on downbeats |
| Entrances and exits | How elements arrive and leave, travel distance, duration, stagger |
| Transitions | Each type named, when it is used, duration, how often per piece |
| Camera | Allowed moves, one per shot, speed, what is banned |
| Type motion | How text enters, emphasis, exit |
| Easing by role | A table of role, ease, duration, each mapped to a brand kit ease |
| Density | Graphic events per beat, focal graphics per shot, what may share a frame |
| Dropped | What the reference does that the brand forbids, and the replacement |
| Bans | The brand bans plus any the reference adds |
| Demos | Where the test files live and the date they passed |

## Level 3: from system to a beat-by-beat video prompt

1. **Write the prompt from the system.** Give the model the system name, the topic, the target video
   model and the format, and ask it to write a timestamped beat-by-beat prompt. It must open the
   system file first; if it writes without reading it, the system is not applied. Ask for
   transitions and camera. Ignore earlier iterations so the result is fresh.
2. **Shape of the prompt.** A premise in one block, an asset list, a look taken from the system
   (the brand files, not invented), then a beat sheet with seconds per beat, one action per line,
   camera and transition named. Video prompts describe motion and camera only; the look comes from
   locked references (see `generation-budget`, Draft then final).
3. **Beat sheet gate.** Present the motion design sheet, shot list and camera angles. The owner
   approves before any render. A wrong beat costs nothing here and a full render later. In
   autonomous mode, write it to `NOTES.md` and stop at this gate for paid steps; unpaid code builds
   may continue.
4. **Storyboard or straight to video.** Board first (stills, one sheet) when anyone else has to
   approve, when there are more than a few beats, and for all client work. Straight to video for a
   short exploratory clip you would happily regenerate. Stills take the stills ladder in
   `generation-budget`.
5. **Budget gate.** Before any paid render, follow `generation-budget`: walk the free routes first
   (the whole piece in code, generated footage only as a layer), then quote, then ask. The cap, the
   draft-then-final order and the one-variable-per-test rule apply.
6. **Render route.** Higgsfield runs through Studio, or through the connector, which the guard hook
   gates. No client material goes to Higgsfield unless the owner approves that client.
7. **Check the result.** Score with `critique-loop.md`. Generated text inside video is the weakest
   part (misspelled words); set on-screen text in code on top of the footage.
8. **Package.** When the pipeline works twice, note it in the system file's Demos section and in the
   delivery note so the next piece starts from it.

Done when the owner has approved the beat sheet, the budget message is answered, and the delivery
note names the system, reference and scores.

## Example

`motion/systems/clip-and-stagger.md` in the Antelum brand kit, extracted from the Open Animate
preset catalogue and its launch-video template (Refs id `20261006-092704-ghc`).
