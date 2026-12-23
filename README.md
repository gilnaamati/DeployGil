# DEPLOY!

Browser rebuild of **DEPLOY!**, a 2-player Flash base-building game: place your reactor, build turrets and
light/heavy ship factories from blueprints, and fly your mothership to defend, attack, ram or laser the enemy.

- **Phone, portrait:** one finger. Drag to move, hover a blueprint to build, lift your finger to fire a charged laser.
  Play the computer, **2 players on one phone** (a finger zone at each end), or **online** on two phones.
- **Desktop:** 2 players on one keyboard (WASD / arrows), or against the computer (Easy / Normal / Hard).
- **Watch CPU vs CPU** at ×1–×5 from the main menu.

Everything is one file (`index.html`) plus the original images and sounds — no build step. Online play needs the small
relay server in `server/` (no npm dependencies).
Every gameplay value is in **Parameters**; balance lives in named parameter sets that can be exported/imported as JSON.

## Online play

Main menu → **PLAY ONLINE** → one player taps *Create room* and sends the 4-letter code or the invite link, the other
joins. The host (red, bottom) runs the match in their browser and streams it ~15 times a second; the guest (blue) sends
its finger input and sees the board turned so that its own base is at the bottom. The server only pairs players by
room code and relays messages (`server/server.js`, WebSocket code from Battlezoo in `server/ws.js`).

- **Render (free web service, Docker):** dashboard → New → Blueprint → this repo (`render.yaml`). The service serves
  the game too, so its own address (https://deploygil.onrender.com) works for everything. The free plan sleeps after
  ~15 min without visitors; the first visit after that takes about a minute.
- The GitHub Pages build connects to `wss://deploygil.onrender.com/ws` by default; another server can be set under
  *server* in the online screen, or with `?server=wss://…`. Invite links include it.
- Same Wi-Fi test: `node server/server.js` (Node 18+), then both phones open `http://<that-computer's-IP>:8080`.
- `GET /health` returns `{"ok":true,"rooms":…,"players":…}`.

## Hosting

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root → https://gilnaamati.github.io/DeployGil/
- **Render:** see *Online play* above (the blueprint now creates a web service, which online play needs).
