# Escorrega

You slide down in an aluminium basin while one place turns into the next: a rainy street becomes the inside of a shopping mall without the ride ever stopping.

- **Fortaleza**: the seafront of a Brazilian city, the sea with its sail rafts, a night street in the rain, a mall and an avenue at dawn.
- **Planet Earth**: forest, the ceiling of a cave, desert, road and, carried by a bird, snow.
- **Bottom of the Sea**: beach, reef, shipwreck, abyss and the inside of a whale.
- **Grocery Run**: car park, supermarket, fruit section, freezers and the checkout belt.
- **Human Body**: hair, skin, throat, stomach, a bacterium and an artery.
- **Universe**: the Sun, the Moon, Mars, Saturn's ring and a black hole, upside down.
- **The Band**: piano, guitar, drums, a vinyl record and a loudspeaker.
- **Inside Out**: places you already know, all of them on the ceiling.

You don't choose the speed: it goes up with every place and every stage. Some changes of place are gaps, and whoever doesn't jump falls. Coins buy characters and sleds, sleds have their own powers, and there are powers to pick up on the way (magnet, boost, shield, double coins, slow time, an extra life). A few items show a price in reais, but they are locked: the game has no payments.

![Places from the game](img/worlds.jpg)

**Play:** https://franciscoalanv-ai.github.io/escorrega/

Arrow keys or A/D to steer, Space to jump. P pauses. On a phone, the basin follows your finger; swipe up, tap, or touch with a second finger to jump. The game speaks Portuguese or English, following the browser. Progress is saved in the browser only.

## What may be useful to you

The game is one HTML file with no images, models or audio files. Three parts are easy to lift into another project:

- **A track that rolls itself up** (`src/glsl.js`). Everything lives in flat coordinates (sideways, height, distance) and one shader function bends it. Changing a single number, the curvature, turns a flat road into a tube or a tiny planet while you are in the air.
- **Anything can become anything** (`src/moldes.js`). Every object is a list of parts, and all parts share the same mesh, so a palm tree turns into a street lamp vertex by vertex, on the GPU.
- **Music that follows how well you play** (`src/som.js`, `src/musicas.js`). Each stage has its own song in five layers. Coins bring layers in, crashes take them out.

A place is one entry in `src/mundos.js`: its ground, sky, sounds, obstacles and scenery. The objects are in `src/props_a.js`, `props_b.js` and `props_c.js`, ground patterns in `src/pista.js`, and stages are lists in `src/fases.js`.

## Run it

```
npm install
npm run build      # writes docs/index.html
npx playwright install chromium
npm test           # an autopilot slides each stage several times to check that there is always a way through
```

`window.__pular(2, 3)` in the browser console jumps to stage 2, place 3.

## Status

Version 0.3. Tested in Chromium at desktop and phone sizes. It has not been tested on many real phones yet, and reports about slow devices are welcome in the issues.

## How it was made

Idea and direction by [franciscoalanv-ai](https://github.com/franciscoalanv-ai). The code was written with AI: Claude did the visuals, the game and the sound engine; ChatGPT did the first prototype, composed the eight songs and reviewed the stages and the economy.

## Leia em português

Você desce numa bacia de alumínio por oito fases, e cada lugar vira o próximo enquanto você escorrega. A velocidade só aumenta. As moedas compram personagens e escorregadores. Para contribuir, leia o [CONTRIBUTING.md](CONTRIBUTING.md). Pode abrir issue em português.

MIT license. Uses [three.js](https://threejs.org) (MIT).
