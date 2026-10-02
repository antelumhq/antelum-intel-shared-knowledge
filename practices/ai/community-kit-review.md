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
| RUBRIC console | Adopt the token | No code change upstream, but its templates support a shared API token, which we now switch on. |
| RUBRIC Second Brain | Adopt both changes | Keys are masked in the memory index (`_install/antelum-brain-redact.js`). New memories are filed under their type's heading, User, Feedback, Project or Reference (`_install/antelum-brain-filed-index.js`). |
| Model Router v2 | Skip | Workers send build specs and file content to OpenAI through a proxy logged in to a ChatGPT account. Not acceptable for client work, and the terms-of-service position is the vendor's own claim. |
| Jev | Skip | Posts every prompt to a third-party decision model and needs a key. Our model rule in the global config does the same job locally. |

## Console token

Adopted. The console API now requires the shared `RUBRIC_TOKEN` header. The scaffold creates the token on first start, hands it to its own page, and refuses requests not addressed to localhost (`_install/antelum-console-token.js`). Scripts that call the console read the token from `y5am-os/console/.rubric-token`.

## Next review

Run the same test on the next release. Diff against `kits/console/extracted/` and `kits/second-brain/extracted/`, not against the live folders.
