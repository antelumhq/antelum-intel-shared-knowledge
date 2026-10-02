# Client-safe AI and agents

How Antelum builds AI chat and agents on a client's data. It matches the data-handling band on the pattern board: named access, everything logged, nothing used to train a model.

## Principles

1. **Tied to a task.** Every agent has one job the client named, an owner at the client, and an off switch.
2. **Scoped access.** The agent reads the serve layer or the specific tool it needs, with its own credentials and the narrowest role that works. Never the owner's login, never write access it does not need.
3. **Logged.** Every question, the data it used and the answer are logged where the client can read them, kept for a period the client chose.
4. **No training on their data.** Use providers and settings where the client's data is not used for training, and say so in writing. Confirm the current terms before quoting them; they change.
5. **Cites its source.** Answers about numbers name the table and its freshness. If the data cannot answer, the agent says so instead of guessing.
6. **Humans approve actions.** Anything that sends, pays, deletes or publishes waits for a person to confirm, unless the client has explicitly signed off an automation with limits.
7. **Tested on their data.** Before handover, a fixed set of real questions with known answers is run and the results are shown to the client. The same set is re-run after every change.

## Build checklist

- [ ] The job, the owner and the off switch are written in the project's decision record.
- [ ] Credentials are the agent's own, stored as secrets, with the narrowest role.
- [ ] Logs are on, readable by the client, with a retention period.
- [ ] Provider terms on data use were checked on the date of build and recorded.
- [ ] The question set exists, passes, and is kept with the code.
- [ ] Personal data is minimised: the agent sees only the columns it needs.
- [ ] The client knows how to switch it off and how to remove Antelum's access.

## Tools

`claude-api` for building on Claude (model choice, tool use, caching), `workflow-authoring` for multi-step agent runs, `writing-for-agents` for the instructions the agent reads, `source-check` for verifying the numbers it answers with.

## Wording for the client

Use the pattern board's data-handling band as the source for client-facing wording ("Your data stays in your environment", "Named people, named scopes, removed when the work ends", "Everything logged"). The "no training on your data" line is confirmed per provider before it is promised.
