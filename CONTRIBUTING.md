# Contributing

Issues and pull requests are welcome in English or Portuguese.

Good first contributions:

- a new language: add it to `T` in `src/jogo.js` and to the phrases in `src/lembrancas.js`
- memories that sound like a real life where you come from
- a report from a phone or old computer where the game runs slowly (say the model and browser)

Before a pull request, run `npm run build` and `npm test`. The test fails when the autopilot cannot finish a life in more than a third of the runs, which usually means an obstacle row became unfair.

Rules that keep the game readable: obstacles are always dark with a light edge, coins are the only golden thing on screen, and nothing flashes fast.
