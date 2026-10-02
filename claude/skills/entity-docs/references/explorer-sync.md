# Explorer sync

Loaded from `entity-docs` workflow step 5: keeping the model explorer in step with the docs.

5. Update the explorer in the same pass — it is part of the entity's documentation, never an afterthought.
   Its data is generated: columns, types, keys and rules come from the code (schemas and the Gold table
   configs); grain, notes, source mappings and planned tables come from the model sidecars in the docs
   repo. Edit the right one, run the explorer sync tool from the code repo, then the explorer's smoke,
   focus and lineage checks. A column decided in the report is reflected there the same day, with the
   reason that decided it. Then the index and delivery-plan status lines.
   The sidecars follow the same rules as a page: no dates, counts or build history ("built on", "run
   clean", "on the nightly since"), no comparison with the old build.
   The side panel is hand-kept, outside the generated data block, and keeps these conventions:
   - **"How to read this"** (the panel before any table is clicked) says how to use the page (the entity
     picker, hover, click, and an **In platform only** toggle that keeps only the tables built in the
     development environment), then *What you find when you click a table* (Links, Grain, Keys, Table
     columns, the Silver source table with its kept columns, cleaning and quality rules, Data quality rules,
     Design decisions and Caveats, Tables it keys into and tables that key into it, Load and refresh), then a legend of
     every tag. A new tag or section is added to it in the same change.
   - Relationships use these terms: **Tables it keys into** (listed first)
     and **Tables that key into it**, never "Feeds" or "Described by".
   - **Load and refresh** is short and at the bottom: schedule, pipeline, notebook and entity name, and one
     line on how the load works. It is written by the sync tool; change it there.
