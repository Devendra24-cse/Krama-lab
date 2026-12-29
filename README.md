# Krama Lab

A static ranking site. Private beta for testing. No Python, server-side code, API keys or build step are required.

## Try it

Extract the entire archive and open index.html. For the most reliable PNG export, open this folder in VS Code and use Live Server on index.html. Some browsers restrict images and storage when opened directly from disk.

To recover a previous ranking, choose Open File and select the saved JSON. Recent lists use the existing tvLists key in the same browser profile and origin. Changes of address, port or local file path can separate browser storage. Keep JSON backups. Older D-tier entries appear under review for reassignment.

## Files

- index.html, style.css, app.js and export.js run the site.
- featured.js contains small homepage and category artwork references.
- data contains five independently loaded category scripts. The first visit to Movies loads about 6.2 MB and Games about 3.3 MB before transport compression. These are static catalog snapshots.
- assets contains images, typography licenses, the favicon and social preview.
- Use the contents of this directory at the root of a static host. Keep the paths intact. Nothing has been published. Replace both social image metadata paths with an absolute HTTPS address once the public domain is known.

## Release checks

Read SOURCES.md before making a public repository or hosting the files. This package preserves the original data and art for evaluation. It does not grant redistribution rights.

Chrome layout tests at 390 and 1440 CSS pixels exercised all five categories, About, an older file with a D-tier entry, and PNG rendering with Shutter Island, a second bundled poster and one deliberately missing image. Each run produced one fallback title card. Homepage subresources measured 272 and 274 KiB decoded in those runs, excluding the HTML document. Random artwork changes the result. Neither homepage fetched a category database. Automated logic tests covered genres, reverse sorting and a restricted person search.

These are simulated viewport widths. Live search availability, physical touch devices and every browser or remote cover were not exhaustively tested. External servers can still refuse requests. When no exportable cover is available, a title card preserves its place. Use JSON to keep an editable version.
