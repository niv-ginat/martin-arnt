# martinarnt.com

Single-page site for chef Martin Arnt. Plain HTML/CSS/JS, no build step, hosted on GitHub Pages.

- `index.html`: hero (Mel's kitchen photo + MARTIN / ARNT logo) → scroll marquee → bio → facts → cuisine collage → pinned sideways "Maisons" row → contact
- `style.css`: layout and scroll effects, driven by CSS variables (`--h` hero, `--r` reveals, `--m` Maisons progress)
- `main.js`: sets those variables from scroll position, so every animation plays forward going down and rewinds going up. Respects reduced-motion.
- `images/`: web-sized JPGs (1600–1800px). Originals live in Dropbox › 1. Current Work › Mel Arnt › Martin Arnt Website › Photos.
- When you change style.css or main.js, bump the `?v=` number in index.html so browsers load the new version.
