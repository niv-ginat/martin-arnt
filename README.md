# martinarnt.com

Single-page site for chef Martin Arnt. Plain HTML/CSS/JS, no build step, hosted on GitHub Pages.

- `index.html`: hero (text logo over photo) → bio → photo cascade → contact
- `style.css`: layout and every scroll effect, driven by CSS variables (`--h` for the hero, `--r` for reveals)
- `main.js`: sets those variables from scroll position, so animations play forward going down and rewind going up; also lays out the cascade (3 columns on desktop, 2 on phones). Respects reduced-motion.
- `images/`: web-sized JPGs (about 1600–1800px, hero 2560px). Full-size originals live in Dropbox › 1. Current Work › Mel Arnt › Martin Arnt Website › Photos.
