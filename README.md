# Escorrega

Grandma's aluminium basin gets loose on the seafront. Every time it hits the ground, the ground becomes somewhere else: the new place spreads from the point of impact like a wave, and then its sky closes over you.

- **Fortaleza**: the seafront of a Brazilian city, the sea with its sail rafts, a night street in the rain, a mall and an avenue at dawn.
- **Planet Earth**: forest, cave, desert, road, the clouds on the back of a macaw, and snow. What falls aims at you.
- **Bottom of the Sea**: beach, reef, shipwreck, abyss and the inside of a whale. A current drags you sideways.
- **Grocery Run**: car park, supermarket, fruit section, freezers and the checkout belt. Wet floor.
- **Human Body**: hair, skin, throat, stomach, a bacterium and an artery. Every heartbeat is a jolt.
- **The Band**: piano, guitar, drums, a vinyl record and a loudspeaker. Everything swaps places on the beat.
- **Amusement Park**: gates, roller coaster, ghost train, ball pit and the big wheel. The power keeps failing.
- **Garden**: ant-sized, through grass, an anthill, a flower, a web and an apple. The bugs come after you.
- **Bedroom**: toy-sized, over a desk, a train track, under the bed and through a sheet tent. The way shuts as you get close.
- **São João**: a June festival in the backlands of Ceará.
- **Greek Mythology**: a harbour, the labyrinth, a floating mosaic, the river Styx, a forge and the stairs of Olympus.
- **The World After Us**: rails above an empty city, an overgrown avenue, a flooded mall, a power plant, a dry beach and the old park.
- **Norse Mythology**: a fjord, the wolf forest, the dwarves' forge, an ice field, the rainbow bridge and Valhalla.
- **In the Beginning**: a garden, the ark, the tower, the parted sea, the desert and the star.
- **Gregorian Chant**: a mountain monastery, its cloister, library, candle nave, crypt and bell tower.
- **Ancient Egypt**: the Nile, the sphinxes, inside the pyramid, the treasure, the underworld and the boat of the sun.
- **Inside Out**: places you already know, all of them on the ceiling, with left and right swapped.
- **Universe**: the Sun, the Moon, Mars, Saturn's ring and a black hole.
- **The End of the World**: pieces of every other stage, all the tricks at once. Almost impossible without help.

You don't choose the speed: it goes up with every place and every stage. Each stage is harder than the one before. Each place ends in a ramp that throws you; in the air you can flip, and landing mid-flip makes you wobble. The way out is always the same: arrows, a yellow ramp, a door of light, and the next place is on the other side. In the air you sometimes ride something: a macaw, a ray, a dragonfly, a comet. In the last five stages, very rarely, there is a heart. Coins buy 30 characters and their matching sleds; a few change the game (one slows the world down, one lights up the dark). Three coin packs, five sleds and the season pass are sold for real money through Stripe payment pages, on the website only. Everything the game needs to be finished is free, and there are no ads.

**Seasons.** The opening screen is split between the two sides of the season, and your finger drags the border. The season stage is open to everyone, and it runs up or down depending on the side you pick. Collecting feathers or embers in any stage unlocks both characters and their sleds. Season 1, Angels and Demons, runs until January 20, 2027. A season is one file: `src/temporada.js`.

**Grandma's letters.** Every stage hides one envelope, a little off the safe path. Together they tell where the basin came from.

Besides the stages there are two other modes. **Multiplayer**: five on the same track, three lives each, boxes with a banana, a coconut, ink, ice, a boost or an anvil, and the last one standing wins; empty seats go to robots, always labelled. **Endless**: the same track for everybody each day, with a world ranking. The rooms live in `servidor/salas.sql` (Supabase), and the race itself goes through Supabase Realtime (`src/multi.js`).

![Opening screen of season 1](img/season.jpg)

![Places from the game](img/worlds.jpg)

**Play:** https://franciscoalanv-ai.github.io/escorrega/

Arrow keys or A/D to steer, Space to jump. P pauses. On a phone, the basin follows your finger; swipe up, tap, or touch with a second finger to jump. The game speaks Portuguese or English, following the browser. Progress is saved in the browser; a code (and, when enabled, a Google account) carries it to another device.

## What may be useful to you

The game is one HTML file with no models; the only images are the stage thumbnails and icons. Recorded audio, when present, is loaded from `docs/sons/`. Three parts are easy to lift into another project:

- **A track that rolls itself up** (`src/glsl.js`). Everything lives in flat coordinates (sideways, height, distance) and one shader function bends it. Changing a single number, the curvature, turns a flat road into a tube or a tiny planet while you are in the air.
- **Anything can become anything** (`src/moldes.js`). Every object is a list of parts, and all parts share the same mesh, so a palm tree turns into a street lamp vertex by vertex, on the GPU.
- **A world that spreads from a point** (`ONDA` in `src/glsl.js`). One radius decides, per pixel on the ground and per vertex on the objects, whether something already belongs to the next place. The sky has its own boundary, closing from the top.
- **Textures without images** (`src/texturas.js`). Eighteen materials, with relief and gloss, are calculated on load and shared by the ground and every object.
- **Music that grows** (`src/som.js`, `src/musicas.js`). Each stage has a song that gains a layer with every new place. A coin never plays over it: it lights a note of the chord that is sounding, on the beat.

A place is one entry in `src/mundos.js`: its ground, sky, sounds, obstacles and scenery. The objects are in `src/props_a.js`, `props_b.js` and `props_c.js`, the newer stages are in `src/fases_d.js`, `fases_e.js`, `fases_f.js` and `ceus.js`, ground patterns in `src/pista.js`, and stages are lists in `src/fases.js`.

## Run it

```
npm install
npm run build      # writes docs/index.html
npx playwright install chromium
npm test           # an autopilot slides each stage several times to check that there is always a way through
```

`window.__pular(2, 3)` in the browser console jumps to stage 2, place 3.

## As an app

The site installs from the browser and works offline. `app/` wraps the same files with Capacitor, and `.github/workflows/aplicativo.yml` builds the Android and iPhone projects in the cloud. Steps for the stores, in Portuguese, are in [app/LEIA.md](app/LEIA.md).

Purchases: the game asks the edge function in `servidor/functions/loja` for a Stripe page. Prices live there, not in the browser. When the player comes back, the same function asks Stripe if it was really paid, and only then the item is unlocked. While the function has no Stripe key, the shop says it is coming soon.

## Status

Version 0.14.0. Tested in Chromium at desktop and phone sizes. It has not been tested on many real phones yet, and reports about slow devices are welcome in the issues.

## How it was made

Idea and direction by [franciscoalanv-ai](https://github.com/franciscoalanv-ai). The code was written with AI: Claude did the visuals, the game and the sound engine; ChatGPT did the first prototype, composed the first eight songs and reviewed the stages and the economy.

## Leia em português

Você desce numa bacia de alumínio por vinte e cinco fases, e cada lugar vira o próximo enquanto você escorrega. A velocidade só aumenta. As moedas compram personagens e escorregadores. Para contribuir, leia o [CONTRIBUTING.md](CONTRIBUTING.md). Pode abrir issue em português.

MIT license. Uses [three.js](https://threejs.org) (MIT) and the fonts Titan One, Signika and Bagel Fat One (SIL OFL, texts in `src/fontes`).
