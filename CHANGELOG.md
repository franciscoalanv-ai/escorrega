# Changelog

## 0.6.0 (2026-12-26)

Twelve stages and 63 places. New stages: Amusement Park, Garden, Bedroom and São João in the backlands. Places are more than twice as long, the speed climbs further, and only the first stage is plain: every other one has its own problem (falling things that aim at you, a sideways current, a wet floor, heartbeats, obstacles that move on the beat, power cuts, bugs that chase you, a way that shuts). The bird no longer drops you back on the road: you ride it through the clouds.

The next place starts to show before the jump, and takes longer to spread. Each new place gives back one basin.

New modes: Endless (the same track for everybody each day, with your own ghost), Outrun the Wave, and Build Your Track, which can be sent as a link. Close shaves pay coins. A photo of the run at the end. New lettering.

Everything that is only looks now costs coins. Coin packs, power sleds and the season pass show a price but stay locked. The world ranking is written (`src/ranking.js`, `ranking.sql`) and hidden until a server is connected.

## 0.5.0 (2026-12-26)

New look. Every edge is rounded, and everything has a material: wood, bark, brick, stone, cloth, metal, Portuguese pavement. Trees and palms have cut-out leaves, and there is standing grass. All 18 textures are computed when the game opens (about a quarter of a second), so it is still one file with no images. Three levels of detail by distance.

## 0.4.0 (2026-12-25)

The change of place is now an impact: you jump on the arrows, dive, hit the ground, and the new place spreads from there in a circle until its sky closes over you. Low sun with long shadows, haze, clouds with volume and textured ground. Birds fly and flap, fish swim, plants sway, obstacles move in their own way. The magnet is the only power on the track. Upside down is only in the seventh stage. Each stage is hard in its own way, and obstacles grow with the stages. Coins no longer play over the music. New sled list, premium skins and a season pass with missions (everything paid is still locked).

## 0.3.0 (2026-12-25)

Rebuilt from player feedback. Eight stages with real places. Places now flow into each other instead of cutting. Speed grows by itself, obstacles move, and gaps must be jumped. Objects are made of many parts, so they look like what they are. New: upside-down scenes, powers, 14 characters, 12 sleds, a song per stage, pause, and steering that follows the finger on phones. Fixed: coins lost when leaving mid-run, a second finger cancelling the steering, early jumps ignored, buying without confirmation, and buttons overlapping on landscape phones.

## 0.2.0 (2026-12-25)

Five stages with 27 places, eleven ways of travelling between them, coins, a shop with 8 characters and 7 sleds, three goals per stage. The ageing idea from 0.1 was dropped because it was confusing.

## 0.1.0 (2026-12-25)

First release: eight worlds, ageing character, morphing jumps, procedural music, Portuguese and English, calm motion option.
