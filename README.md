# Tukloo — The Light We Keep

A ten-chapter browser adventure with physics puzzles, original painted environments, character selection, hints, sound, and keyboard and touch controls.

## Run locally

```sh
git clone https://github.com/tukloo/tukloo.github.io.git
cd tukloo.github.io
python3 scripts/serve.py
```

Open http://localhost:4173. There is no build step. Python 3 is required for the preview server. The game itself uses HTML, CSS, JavaScript and Canvas.

## Play

Choose a character and a chapter. The chapter briefing explains the controls for its puzzles. Move with A/D or the arrow keys, jump with Space, and use the on-screen touch controls on phones and tablets. Pause to read the complete objective or open hints. Chapter entry requests fullscreen where supported; the game stage uses a 16:9 aspect ratio.

Progress and scores are saved on the current browser. Google sign-in, cloud saves and global top-five rankings require a Firebase project, public web configuration in `firebase-config.js`, and deployment of the included Firebase functions and rules. Firebase is currently unconfigured; local play works without it.

## Repository

- `index.html`, `chapter-*.html`: entry points and chapter links.
- `js/`, `css/`: complete editable game source.
- `assets/`: original PNG artwork, the existing WebP versions, SVG and audio files. Original assets are included unchanged.
- `scripts/`, `tests/`: preview server, route checks and development tests.
- `functions/`, `firestore.rules`, `firebase.json`: optional Firebase backend.
- Design documents describe the chapters and story.

Generated test captures, video renders and local backup folders are omitted. No game code or artwork is bundled, resized or optimized for this checkout.

## Development checks

For the dependency-free scoring check:

```sh
node tests/scoring.cjs
```

Gameplay and browser checks need Node.js, `npm install`, Google Chrome, and the preview server running on port 4173. Run `npm run test:gameplay` to check gameplay. The named checks are listed in `package.json`; for example `npm run test:minimal-hud` and `npm run test:characters`.

## Publish to GitHub Pages

After making changes, commit them and push to the repository with your GitHub account:

```sh
git push origin main
```

In the repository's Settings → Pages, select deployment from the `main` branch and `/ (root)`. The root includes `.nojekyll` and `index.html`. The intended site address is https://tukloo.github.io/.
