Updated: 2026-10-03

# Reference grammar

A good reference raises the result more than any prompt wording. Take its grammar, never its
content.

## Where to find references

- The owner's own picks.
- The `antelum-design` reference library (35 sites).
- Public galleries of AI-made product films (search for "made with Claude" launch videos), and
  well-made launch films from studios the owner likes.

## Extracting the grammar from a video

1. Download the video into the project's `reference/` folder (ask the owner first; state source and
   size). Use `yt-dlp` or the link the owner gives.
2. Extract a frame every half second:
   `ffmpeg -i reference/ref.mp4 -vf fps=2 reference/frames/f_%04d.png`
3. Look at the frames in order and write `style-guide.md` with:
   - palette (hex values sampled from frames);
   - type (faces or nearest free match, weights, sizes, case, tracking);
   - shot lengths (seconds per shot, average and range);
   - transition types and how often each appears;
   - camera moves (push, pan, rack, whip, none);
   - texture and grain;
   - how text enters and exits;
   - pacing against the music, if there is any.
4. Write `shot-list.md` for the new film in that style, using the brand's real screenshots.
5. State in both files: grammar taken from the reference, no content, logos or characters copied.

## Extracting the grammar from a website or deck

Screenshot the key sections at desktop and mobile width, then record the same fields minus shot
lengths, plus spacing scale, grid and component shapes.
