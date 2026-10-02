---
name: mermaid-class-diagram-notation
description: Table and model diagrams use Mermaid classDiagram with min-max at both line ends, a directional arrow along the foreign key, verb-only labels, and NBSP-padded members. Never erDiagram.
metadata:
  type: feedback
---

Every diagram that shows tables or models (full models, reduced stars, lineage of tables) is a Mermaid `classDiagram`:

1. Min-max multiplicity at both extremities of the line (`"1"`, `"0..1"`, `"0..*"`, `"1..*"`).
2. A directional arrow that follows the foreign key: the table holding the fk points at the table holding the pk.
3. A label that holds only the verb, never a number. Example: `dim_contact "0..*" --> "0..1" dim_customer : contact of`.
4. Members inside a box are three aligned columns separated by `│`: type, name, key marker.

`erDiagram` is banned for relationships: crow's foot and centre-only labels cannot express this notation. Never switch diagram type for layout reasons. Column-level detail goes in mapping tables beside the diagram, not in wider boxes.

**NBSP padding.** Pad every member line with U+00A0. Only the leading indentation stays ordinary. Every space after the first non-space character, including the alignment padding and the spaces around each `│`, is non-breaking. mermaid-cli wraps a member containing ordinary spaces without growing the row height, so the wrapped half draws over the next row and the box is unreadable. The wrapping can arrive with any unpinned release, and NBSP does not depend on the version. Make the publish script refuse a member line with ordinary spaces.

**Verify by looking at the rendered PNG**, never by counting characters. Render with the publish script's own flags (for example `mmdc -i file -o out.png -b white -s 2 -q`).

Related: [[confluence-publishing]].
