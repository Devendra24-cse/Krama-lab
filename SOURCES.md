# Sources and release review

The data and artwork came from the supplied TierVault project, with one added Shutter Island poster from TMDB. The new social preview uses only typography and geometric shapes. Keep this beta private until the remaining rights questions are resolved. This review does not grant permission to republish content.

## Before making a public repository

- Movies use a [TMDB and IMDb snapshot](https://huggingface.co/datasets/HenryWaltson/TMDB-IMDB-Movies-Dataset), Cinemeta search and metadata, and MetaHub and TMDB artwork. Verify the snapshot license, underlying data and image permissions. [IMDb terms](https://developer.imdb.com/non-commercial-datasets/) describe personal, noncommercial use. [TMDB requirements](https://developer.themoviedb.org/docs/faq) include an approved logo and notice for API attribution. About has the notice. Add an approved TMDB logo before release if using those services. No separate redistribution license was verified for Cinemeta, MetaHub or the posters.
- Songs use Apple iTunes Search and Lookup with the India storefront. [Apple promotional terms](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html) restrict how album art may be used. A store link in a details dialog does not establish permission for ranking, bundling or exporting album art. Obtain permission or replace the covers with licensed or original art and confirm metadata rights.
- [TVmaze](https://www.tvmaze.com/api#licensing) supplies TV and anime metadata. The adapted TVmaze data is offered under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes include selecting fields, organizing categories, assigning internal IDs and compressing records. Preserve credits and ShareAlike for adaptations. Verify third-party art separately.
- Games use [Steam Insights](https://github.com/NewbieIndieGameDev/steam-insights), Steam storefront images and SteamCMD developer metadata. Check dataset redistribution and publisher permissions before reposting assets. [Steam artwork documentation](https://partner.steamgames.com/doc/store/assets) describes graphics specifications and does not establish a blanket grant to this site.
- Check every bundled image, external lookup service, exported image and dataset for the intended use. Remove or replace uncleared material before public distribution. Self-hosting or linking to a file does not establish permission.
- Inter and the DejaVu Sans symbol subset have license files under assets/fonts.

## Network and privacy

Search and detail views may send queries or IDs to v3-cinemeta.strem.io, api.tvmaze.com, itunes.apple.com and api.steamcmd.net. The iTunes JSONP integration runs third-party JavaScript in the page. Review that trust boundary ahead of public hosting. Image requests may go to TMDB, TVmaze, MetaHub, Steam or Apple servers. Provider quotas, availability and cross-origin rules can affect search and PNG exports. No analytics service is bundled. Rankings are stored in browser storage. Shared link fragments and exported files contain list data.
