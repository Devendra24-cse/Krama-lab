# Krama Lab

Rank favorites, compare two picks, or guess movie and song durations. Krama Lab runs on static hosting, including GitHub Pages, without a build step or API keys.

## Try it

Extract the entire archive and open index.html. For the most reliable PNG export, open this folder in VS Code and use Live Server on index.html. Some browsers restrict images and storage when opened directly from disk.

To recover a previous ranking, choose Open File and select the saved JSON. Recent lists use the existing tvLists key in the same browser profile and origin. Changes of address, port or local file path can separate browser storage. Keep JSON backups. Older D-tier entries appear under review for reassignment.

## Modes

- **Tier List** — Rank items, save an editable JSON file, or export a PNG.
- **Pick Me** — Choose a favorite from each pair. Try a collection, a genre, or Surprise Me.
- **Runtime** — Guess the length of five movies or songs. Choose a collection, search for a person or artist, browse genres, or use Surprise Me.

On phones, categories appear as full-width banners and collections as vertical lists with artwork.

### Playing Runtime

Drag the slider, scroll over it, or use the arrow keys. Movies use one-minute steps up to four hours. Songs use one-second steps up to ten minutes. Submit a guess to compare the white runtime bar with your guess. The guess bar and number change from green through orange to red as the error increases.

Each round is worth up to 5 points. The tolerance for 5 points is the movie length divided by 21, rounded to the nearest minute, or the song length divided by 18, rounded to the nearest second. Each additional interval costs one point, down to zero. For a 105-minute film, a guess within 5 minutes earns 5 points and a guess 6–10 minutes away earns 4. For a 3-minute song, the interval is 10 seconds.

After five rounds, see your score out of 25. **Play Again** starts another game with the same selection. **Cancel** returns to collections. Scores stay separate from saved tier lists.

Runtime needs an internet connection to look up movie durations through Cinemeta and song durations through iTunes. If fewer than five distinct titles have usable durations, retry or choose another collection.

## Files

- index.html, style.css, app.js and export.js run the site.
- pick-me.js handles comparisons. runtime.js handles duration lookups, scoring and round reveals.
- featured.js contains small homepage and category artwork references.
- data contains five independently loaded category scripts. The first visit to Movies loads about 6.2 MB and Games about 3.3 MB before transport compression. These are static catalog snapshots.
- assets contains images, typography licenses, the favicon and social preview.
- Keep the directory structure intact when deploying. Update the social preview URLs in index.html if the site address changes.

## Release checks

Read SOURCES.md before making a public repository or hosting the files. This package preserves the original data and art for evaluation. It does not grant redistribution rights.

Chrome layout tests at 390 and 1440 CSS pixels exercised all five categories, About, an older file with a D-tier entry, and PNG rendering with Shutter Island, a second bundled poster and one deliberately missing image. Each run produced one fallback title card. Homepage subresources measured 272 and 274 KiB decoded in those runs, excluding the HTML document. Random artwork changes the result. Neither homepage fetched a category database. Automated logic tests covered genres, reverse sorting and a restricted person search.

These are simulated viewport widths. Live search availability, physical touch devices and every browser or remote cover were not exhaustively tested. External servers can still refuse requests. When no exportable cover is available, a title card preserves its place. Use JSON to keep an editable version.
