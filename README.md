# Julian Senkbeil’s Website

This static site runs on GitHub Pages at `www.juliansenkbeil.com`. The publishing directory is the repository root. No build, package installation or backend is required.

## Editing the site

- Edit the welcome scene, two example cards and expandable history timeline in `index.html`. Code Examples opens `examples.html`. Game Code Examples still opens `404.html`.
- Replace the introduction marked in `about.html` with Julian’s own words.
- Shared styles live in `assets/site.css`. Homepage layout, the landscape and the space reserved for the companion live in `assets/home.css` and `assets/valley.svg`.
- Navigation, the footer, the terms dialog and scroll effects live in `assets/site.js`. Keep the stored version unchanged for cosmetic updates.

## Playable JavaScript examples

`examples.html` uses the site header, profile avatar and terms dialog. The ten independent lessons share a small canvas engine in `assets/examples.js`. Each code panel displays the source of the function that the lesson runs. The lesson definitions specify terrain, goals and instructions. Edit `assets/pixel-art.js` for the original pixel character, scenery and objects, and `assets/examples.css` for the layout.

Choose a numbered card or focus its scene. Use the on-screen buttons or the keyboard. Move with the left and right arrows, jump with Space, drop with the down arrow, dash with X and enter a cabin with E or Enter. The last card combines the skills in a scrolling trail. Collect all three stars and the key before entering the cabin.

Restart resets one scene. The completion count stays until the page reloads. No player data is saved or sent anywhere.

## Character motion

`assets/avatar.js` draws the original character and header portrait. It shares the head, clothing, shoes and waving hand with `assets/companion.js`, which runs only on the homepage. Keep the deferred scripts in their current order. The existing 404 page uses the original waving routine independently.

The companion waits for the terms dialog to close, then greets the visitor. The controller measures the centre mark and the fixed sidebar after layout changes. Scroll direction determines the walking destination. Large scroll jumps shorten the walk to keep the reading column clear. The animation pauses in hidden tabs and runs at up to 30 frames per second. The pause control and the system reduced-motion setting both provide a static pose.

## Before publishing

The owner and a parent or guardian should review the draft in `terms.html` and remove the draft notice when approved. Increase `version` at the top of `assets/site.js` whenever the terms change materially. The browser stores only this value under `julian:terms`. The dialog is a visitor acknowledgement. It provides no authentication or access control.

## Local checks

Serve this directory over HTTP, for example with `python -m http.server 8000 --bind 127.0.0.1`. Visit `http://127.0.0.1:8000/` in a fresh browser profile. Check that the dialog blocks background interaction, that the full terms open separately, and that accepting unlocks Home and About Me. Clear site data to repeat the first-visit test.

Scroll slowly, then jump to the bottom and back. Leave the companion in the sidebar for about 25 seconds to see the first chair sequence. Check both example links, the keyboard-operated timeline and the pause control on wide and narrow screens. On the examples page, check simultaneous movement and jumping, falling into the lake, the checkpoint and the final locked door.

GitHub Pages automatically serves the root `404.html` for missing paths. It uses `/assets/` and `/` relative to the custom domain, so nested paths work. Keep `CNAME` and `404.html` at the publishing root. Python’s basic HTTP server only previews the design at `/404.html`. To test missing URLs, use a server that returns this file with HTTP status 404, or check a root and nested missing URL after deployment.
