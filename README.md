# Escorrega

A whole life, sliding down in an aluminium basin.

You start at age 2 on the ring of a planet. Every world is ten years: the planet's skin, the sea floor, a farm, a very small planet, a bacterium, someone's artery, and a bottle. The bottle is floating in the space you started from, so it opens and a child begins again.

![Four of the eight worlds](img/worlds.jpg)

**Play:** https://franciscoalanv-ai.github.io/escorrega/

Arrow keys or A/D to steer, Space to jump. On a phone, drag to steer and tap to jump. The game speaks Portuguese or English, following the browser.

## What may be useful to you

The game is one HTML file with no images, models or audio files. Three parts are easy to lift into another project:

- **A track that rolls itself up** (`src/glsl.js`). Everything lives in flat coordinates (sideways, height, distance) and one shader function bends it. Changing a single number, the curvature, turns a flat road into a tube or a tiny planet while you are in the air.
- **Anything can become anything** (`src/formas.js`). A hay bale, a jellyfish and a red blood cell are all the same mesh with different profiles, so a tree turns into a mushroom vertex by vertex.
- **Music you play by collecting coins** (`src/som.js`). Each coin plays the next note of the melody. The tune gets slower and lower as the person ages.

Adding a world is one line in `src/mundos.js`, plus a surface pattern in `src/pista.js`.

## Run it

```
npm install
npm run build      # writes docs/index.html
npx playwright install chromium
npm test           # an autopilot slides 14 times to check that every track has a way through
```

`window.__pular(3)` in the browser console jumps to world 3.

## Status

Version 0.1, just released. Tested in Chromium at desktop and phone sizes. It has not been tested on many real phones yet, and reports about slow devices are welcome in the issues.

## How it was made

Idea and direction by [franciscoalanv-ai](https://github.com/franciscoalanv-ai). The code was written with AI: Claude did the visuals and game engine, ChatGPT did the first prototype, the sound engine and the memories.

## Leia em português

Uma vida inteira descendo numa bacia de alumínio. Cada mundo vale dez anos, cada moeda é uma nota da música, e no fim você vê até que idade escorregou e que lembranças levou. Para contribuir, leia o [CONTRIBUTING.md](CONTRIBUTING.md). Pode abrir issue em português.

MIT license. Uses [three.js](https://threejs.org) (MIT).
