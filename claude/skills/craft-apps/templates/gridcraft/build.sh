#!/bin/sh
# Builds antelum-theme.xlsx: theme colours and fonts from the brand tokens plus a styled sample table and chart.
set -e
gridcraft-cli run --script antelum-theme.jsonl --out antelum-theme.xlsx
gridcraft-cli run --in antelum-theme.xlsx --cmd 'file.exportPdf={"path":"antelum-theme.pdf","fitToPage":true}'
pdfcraft-cli render antelum-theme.pdf --out antelum-theme-preview.png
rm antelum-theme.pdf
