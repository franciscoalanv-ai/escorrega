# Contributing

Issues and pull requests are welcome in English or Portuguese.

Good first contributions:

- a new language: add it to `src/textos.js` and to the names in `src/fases.js`
- a new stage: a list of places that go inside each other, with a reason for each jump
- a report from a phone or old computer where the game runs slowly (say the model and browser)

Before a pull request, run `npm run build` and `npm test`. The test fails when the autopilot misses the end of a stage more than twice in six runs, which usually means an obstacle row became unfair.

Rules that keep the game readable: obstacles are always dark with a light edge, coins are the only golden thing on screen, and nothing flashes fast.
