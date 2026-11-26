# eSportZignal Gaming Hub

Static PWA. No build step, no backend.

## Run locally
VS Code > install **Live Server** > right-click `index.html` > Open with Live Server.
(Or run `npx serve .`) Don't open with file://, service workers and 3D assets need http.

## Add a game each week
1. Create `games/<slug>/index.html` (3D games: put models and textures in `games/<slug>/assets/`).
2. Add `games/<slug>/thumb.webp` (about 400x300).
3. Run `node add-game.js <slug> "Title" 3D racing,arcade "Short description"`
4. Push to GitHub. Cloudflare Pages, Netlify or Vercel redeploys automatically.

## Rules to give your AI when it makes a game
- Use relative paths only: `./assets/car.glb`, never `/assets/car.glb`.
- Prefix localStorage keys with the game slug: `my-game:score`.
- Put libraries (Three.js etc.) inside the game folder for offline play.

## Updating the hub
After changing hub files (html/css/js), bump `VERSION` in `sw.js` so installed apps update.

## Deploy
Needs HTTPS (the hosts above provide it). Users install from the browser menu or the "Install app" button.
