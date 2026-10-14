# PrintCraft learnings (research I-0010, 2026-10-08)

PrintCraft is the repo `storytold/pdfcraft` (CLI `pdfcraft-cli`). v0.4.0, Apache-2.0, about 4.2K stars. The roadmap's own effort-weighted parity is about 30 to 35 percent, the lowest of the seven apps. Treat it as a viewer, organiser and light editor, not an Acrobat Pro replacement.

## Tips and tricks

- CLI covers the batch jobs: `pdfcraft-cli info form.pdf` (structure as JSON), `text paper.pdf --page 3`, `edit in.pdf --rotate 1,2:90 --delete 5 --title "Q3" --out out.pdf`, `combine`, `extract --pages 1,3,5`, `split --every 10 --out-dir parts/`. https://github.com/storytold/pdfcraft/blob/main/README.md
- `pdfcraft-cli tools` prints every tool with its JSON Schema, and `pdfcraft-cli run text_find doc=1 query=invoice` calls one with key=value (values parse as JSON). Use this to find agent tools rather than guessing. https://github.com/storytold/pdfcraft/blob/main/README.md
- Redaction exists: mark text, areas or pages; Search and Redact with patterns; applying removes glyphs, image pixels, vectors and XObject content. Check the result with `text` afterwards to prove the text is gone. https://github.com/storytold/pdfcraft/blob/main/ROADMAP.md
- Action Wizard, forms (filling and authoring, AF scripts) and PAdES B-B signing (with macOS Keychain or Windows CNG store) are listed as shipped. https://github.com/storytold/pdfcraft/blob/main/ROADMAP.md
- Text extraction reaches word-F1 0.98 against pdftotext, a good sign for text-first jobs (summaries, search). (self-reported) https://github.com/storytold/pdfcraft/blob/main/ROADMAP.md
- The project reports zero crashes across a 983-file pdf.js corpus (secondary source, self-reported), but its own nightly fuzz found 7 out-of-memory crashes and 11 hangs in the first run. Run it on untrusted PDFs only in a sandbox. https://www.volanea.com/blog/open-source-adobe-alternatives-rust

## Transferable Adobe knowledge

- Acrobat vocabulary (combine, organise pages, redact, Action Wizard, Prepare Form, comments summary, Optimize) maps over. Acrobat tutorials give the workflow.
- The skills ecosystem has no Acrobat-specific skill (search "acrobat pdf" returned nothing). The general PDF skill is anthropics/skills "pdf" (207K installs, Anthropic licence terms in repo): useful for pypdf/qpdf-style jobs that PrintCraft cannot do (editing existing text, OCR in other scripts). Already close to what we have. https://skills.sh/anthropics/skills/pdf
- Adobe Acrobat JavaScript for forms is partly supported through sandboxed "AF scripts" and a limited JavaScript object model; complex field scripts may fail (unverified in practice). https://github.com/storytold/pdfcraft/blob/main/ROADMAP.md

## Gap fillers

| Gap | Tool | Licence | Note |
|---|---|---|---|
| OCR beyond Latin (OCR is 19 percent done) | Tesseract or OCRmyPDF outside (not HF) | Apache-2.0 / MPL-2.0 (unverified) | Make the searchable PDF outside, then open it. |
| Editing existing text and images | qpdf / pypdf / PyMuPDF outside | varies (PyMuPDF is AGPL) | Check licence for client work. |
| Layout-aware extraction | HF document models (Donut family, etc.) | varies | Not checked (unverified). |

## Watch out

- Editing existing text and images is weak (46 percent for Edit; fonts, subsets, reflow, CJK missing). Add text and images works; changing an existing paragraph may not. https://github.com/storytold/pdfcraft/blob/main/ROADMAP.md
- Redaction on partly covered scanned images removes the whole image, so one mark blanks a scanned page (#283). Redact scanned pages by area on a copy and check. https://github.com/storytold/pdfcraft/issues/283
- Large files: opening a large PDF used about 16 GB of RAM and blocked rendering for 20+ seconds (#307). Split first. https://github.com/storytold/pdfcraft/issues/307
- Export to Word is broken for some PDFs (#314); no Office import (#297); no PDF/A, PDF/X or PDF/UA preflight yet. https://github.com/storytold/pdfcraft/issues/314
- Signatures: no timestamps or long-term validation, no smart cards (#318); signature size cannot be changed (#331); pasting signatures on Windows goes vertical (#299). Do not use it for legally binding signing. https://github.com/storytold/pdfcraft/issues/318
- FDF comment round trip loses reply-parent links and review status (#333). https://github.com/storytold/pdfcraft/issues/333
- Print path: printer not showing on some systems (#293); Windows and web printing are missing in the roadmap table. https://github.com/storytold/pdfcraft/issues/293
- Windows: the 0.4.0 MSI forces a per-user install (#305); the x86 portable does not open (#326); high-DPI to low-DPI monitor drag leaves the window blurry (#324). https://github.com/storytold/pdfcraft/issues/305
- Make Current Properties Default does not survive a restart (#340). https://github.com/storytold/pdfcraft/issues/340
- Secondary coverage warns that basic rendering and organising are far from full Acrobat parity, especially for forms, compliance, signatures and accessibility. https://www.volanea.com/blog/open-source-adobe-alternatives-rust
- No PrintCraft video tutorials found.
