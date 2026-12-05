# DEPLOY!

Browser rebuild of **DEPLOY!**, a 2-player Flash base-building game: place your reactor, build turrets and
light/heavy ship factories from blueprints, and fly your mothership to defend, attack, ram or laser the enemy.

- **Phone, portrait:** one finger. Drag to move, hover a blueprint to build, lift your finger to fire a charged laser.
- **Phone, landscape:** joystick on the right, buttons on the left.
- **Desktop:** 2 players on one keyboard (WASD / arrows), or against the computer (Easy / Normal / Hard).
- **Watch CPU vs CPU** at ×1–×5 from the main menu.

Everything is one file (`index.html`) plus the original images and sounds — no build step, no server.
Every gameplay value is in **Parameters**; balance lives in named parameter sets that can be exported/imported as JSON.

## Hosting

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root → https://gilnaamati.github.io/DeployGil/
- **Render (static site):** dashboard → New → Blueprint → this repo (uses `render.yaml`) → https://deploygil.onrender.com
  (Render picks the subdomain from the service name if it is free).
