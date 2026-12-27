# Study

Interactive study pages, served with GitHub Pages at https://just4art.github.io/study/.

Each page is one self-contained `index.html` in its own folder, grouped by topic:

| Page | Folder |
|---|---|
| Store, update, retrieve: GPT-2 to Kimi K3 | `llm/kimi-lineage/` |

To add a page, put its `index.html` in `<topic>/<page-name>/` and add an entry to the root `index.html`.

## Installed as an app

The site can be added to a phone's home screen and then opens full screen and works offline.

| File | What it does |
|---|---|
| `manifest.webmanifest` | App name, colours and icons |
| `icon.svg`, `icons/` | Browser tab icon and home-screen icons |
| `sw.js` | Keeps a copy of each page and the fonts for offline use; pages are fetched fresh whenever there is a connection |

A new page needs the same `<head>` lines as the existing ones (manifest, icons, `theme-color`, the `apple-mobile-web-app-*` tags),
the service worker registration at the end of `<body>`, and its path in the `PAGES` list in `sw.js`.

## Credits

`llm/kimi-lineage/` is an interactive companion to the worklog
["22580: From GPT2 to Kimi3, Explained"](https://x.com/ali_taha/status/2081762065392541951) by ali (@ali_taha).
The argument and the code listings come from that worklog; full sources are listed at the end of the page.
