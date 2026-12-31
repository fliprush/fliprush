# FlipRush · Gravity Tag

A mobile-friendly 2D arcade game for solo practice or rooms of up to four players. The intro screen opens the single-player, room, store and map sections.

## Play solo

Open **FlipRush.html** in a browser. Choose a starting map and a 1, 2 or 3 minute round, then press **Play solo**.

## Create or join a room

1. Install Node.js 18 or newer on the computer hosting the game.
2. On Windows, double-click **Start-FlipRush.bat**. On macOS or Linux, open a terminal in this folder and run `node server.js`.
3. Keep the server window open. It prints a computer address and a Wi-Fi address.
4. Open the Wi-Fi address on each phone connected to the same network.
5. Choose **Rooms → Create room** and share the five-character code. Friends choose **Rooms → Join room** on the same server.
6. The host selects the starting map, round length and whether bots fill open slots, then starts the match.

For play across different networks, deploy this folder to a Node.js hosting service that supports persistent processes and server-sent events. Use `node server.js` as the start command and the service's `PORT`. Everyone opens the same hosted URL. A public server is not included.

## Controls and powers

- **Phone:** hold ◀ or ▶ to move and tap **Jump** or **Flip**. Use two fingers to move and jump together. Landscape provides the widest view.
- **Keyboard:** A/D or left/right arrows to move, Space or up arrow to jump, E to flip gravity. P pauses solo games.
- Touch another player to pass the glowing chaser ring. Safe players earn 10 points per second and the chaser earns 1.
- Shield pickups block one tag for up to 8 seconds. Boost pickups increase running speed for 4 seconds.
- Maps rotate every 25 seconds with a gradual transition. Players keep their positions. Incoming platforms become solid when clear of players.

## Stars, trophies and cosmetics

Each browser profile starts with 10 stars. Finishing a round awards 10, 6, 4 or 2 stars according to rank. Only first place earns one trophy per round. Ties are resolved by player slot. Use **Store** to buy and equip hats, shirts, pants and glasses. Items cost 2–50 stars.

Stars, trophies and owned items are saved in the browser on that device and origin. They do not automatically transfer between devices or between the standalone file and a hosted game. Rooms share equipped appearance with other players.

## Project files

- `index.html`, `style.css`, `client.js` — responsive interface, controls and store
- `engine.js` — shared simulation, maps and item catalog
- `renderer.js` — arena art, animated characters and previews
- `server.js` — room server and live multiplayer simulation
- `build-offline.js` — run `node build-offline.js` to rebuild the standalone HTML

No package installation is needed. Rooms exist while the server runs and disappear when it stops.
