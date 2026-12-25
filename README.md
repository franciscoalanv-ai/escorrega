# Escorrega

A person slides down in an aluminium basin through five stages, and every stage keeps going deeper into itself.

- **The Seed**: a farmyard, the inside of a fallen apple, the clouds, an ant nest, and the same yard years later.
- **The Missing Sock**: under a blanket, inside the washing machine, a soapy sea, a bottle, and the planet where lost socks go.
- **Someone Asleep**: hair, cheek, yawn, stomach, a bacterium in that stomach, and the artery to the heart.
- **The Sea That Dried Up**: a reef, the abyss, a whale, a desert, an hourglass, and one grain of its sand.
- **Side B**: piano keys, a vinyl record, a planet's ring, a star, and the hole in the middle.

Between places the world melts and rebuilds itself around you: a bird carries you off, a soap bubble floats you out, a yawn swallows you, someone turns the hourglass over. Coins buy 8 characters and 7 sleds, and each sled rides a little differently.

![Six of the twenty-seven places](img/worlds.jpg)

**Play:** https://franciscoalanv-ai.github.io/escorrega/

Arrow keys or A/D to steer, Space to jump. On a phone, drag to steer and tap to jump. The game speaks Portuguese or English, following the browser. Progress is saved in the browser only.

## What may be useful to you

The game is one HTML file with no images, models or audio files. Three parts are easy to lift into another project:

- **A track that rolls itself up** (`src/glsl.js`). Everything lives in flat coordinates (sideways, height, distance) and one shader function bends it. Changing a single number, the curvature, turns a flat road into a tube or a tiny planet while you are in the air.
- **Anything can become anything** (`src/formas.js`). A hay bale, a jellyfish and a red blood cell are all the same mesh with different profiles, so a tree turns into a bubble vertex by vertex.
- **Music you play by collecting coins** (`src/som.js`). Each coin plays the next note of the melody. The tune gets slower and lower the deeper you go.

Adding a place is one line in `src/mundos.js`, plus a surface pattern in `src/pista.js`. Stages are lists in `src/fases.js`, and the ways of travelling between places are in `src/passagens.js`.

## Run it

```
npm install
npm run build      # writes docs/index.html
npx playwright install chromium
npm test           # an autopilot slides each stage 6 times to check that there is always a way through
```

`window.__pular(2, 3)` in the browser console jumps to stage 2, place 3.

## Status

Version 0.2, just released. Tested in Chromium at desktop and phone sizes. It has not been tested on many real phones yet, and reports about slow devices are welcome in the issues.

## How it was made

Idea and direction by [franciscoalanv-ai](https://github.com/franciscoalanv-ai). The code was written with AI: Claude did the visuals and game engine, ChatGPT did the first prototype and the sound engine.

## Leia em português

Uma pessoa desce numa bacia de alumínio por cinco fases, sempre entrando em lugares cada vez mais fundos. As moedas compram personagens e escorregadores. Para contribuir, leia o [CONTRIBUTING.md](CONTRIBUTING.md). Pode abrir issue em português.

MIT license. Uses [three.js](https://threejs.org) (MIT).
