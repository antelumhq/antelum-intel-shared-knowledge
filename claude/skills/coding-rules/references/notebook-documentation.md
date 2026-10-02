# Notebook and cell documentation

Loaded from `coding-rules` when authoring or editing notebooks.


When the code lives in a notebook, combine these coding rules with the notebook documentation style below.

**Top markdown cell (every `NB_*`)** — extended header, prose not code, dense but complete:

- Sections: **Purpose** → **Data Flow** (Source / Dimensions / Reference / Target / Refresh / Scope) → **Business Process** → **Output Schema (N columns)** with **Grain** and *sectioned* column tables (`Column | Type | Business Description | Source`, grouped: keys / FKs / dates / measures / classifiers / quality / audit) → **Key Transformations** (numbered) → **Grain & Key** → **Dependencies** → **Design Decisions (Why…?)**.
- Document: purpose; what the notebook does; source & target datasets; non-obvious joins / filters / business rules / transformations and **WHY** ("future us will thank you"); assumptions, limitations, known issues. For **Gold / Platinum** datasets document each column: Name · Type · Business Description · Source Column(s)/Table(s) · Transformation Logic.
- Beginner-friendly: define each acronym / domain term on first use.
- Keep facts narrow: codes/FKs on the fact, labels in ref/dim tables — don't denormalise labels already provided by a joined ref.

**Hard rules:**

- ⛔ **No mermaid in notebook markdown cells** (Fabric doesn't render it) — use prose, bullets, tables. Mermaid only in `.md` files and the client's wiki (see the `documentation` skill, Mermaid-first).
- ⛔ **Never add ticket references** into notebook markdown. Ticket links live in the tracker, not the notebook.
- ⛔ **Never condense / rewrite / "resume" an existing top cell** — preserve it verbatim; only *append/extend* in-style when new info is needed.

**Code cells** — `# ===` section banners; build → save → verify flow.

Full detail: the `notebook-documentation-style` memory; the `documentation` skill for non-notebook docs.
