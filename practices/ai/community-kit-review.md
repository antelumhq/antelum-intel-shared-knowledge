# Community kit review, October 2026

How we decide whether a RoboNuggets release goes into Y5AM, and what we decided for the five downloads of 2 October 2026. Internal.

## The test

A community release earns a place in Y5AM when all three hold:

1. It does something Y5AM cannot already do, or does it better than our version.
2. No client material and no prompt leaves the machine to a service we have not chosen for client work.
3. It goes in as a patch script under `y5am-os/_install/`, never as a file overwrite, because our board, console and brain have moved well past upstream.

## Decisions

| Release | Decision | Reason |
|---|---|---|
| Agentic OS (board) | Skip | Same release we forked, or older. Our server, calendar tool and dashboard already go further. |
| RUBRIC console | Skip | No code change. Six `.env.example` files only. |
| RUBRIC Second Brain | Adopt one change | Keys are now masked in the memory index (`_install/antelum-brain-redact.js`). The filed-index change waits until `MEMORY.md` has section headings. |
| Model Router v2 | Skip | Workers send build specs and file content to OpenAI through a proxy logged in to a ChatGPT account. Not acceptable for client work, and the terms-of-service position is the vendor's own claim. |
| Jev | Skip | Posts every prompt to a third-party decision model and needs a key. Our model rule in the global config does the same job locally. |

## Open options

- **Console token.** The console templates support a shared `RUBRIC_TOKEN` header. Turning it on would close the unauthenticated localhost console, at the cost of a small patch to every tab's frontend.
- **Filed memory index.** Add `## User` and `## Project` headings to the memory index, then adapt the Second Brain change so new entries land under the right heading.

## Next review

Run the same test on the next release. Diff against `kits/console/extracted/` and `kits/second-brain/extracted/`, not against the live folders.
