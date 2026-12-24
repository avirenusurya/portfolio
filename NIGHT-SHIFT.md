# Night Shift

The game in the arcade machine, pinned to build `8817ec4fff063f2f56a8914cef650e6d11a44181`. Its models, sound and code are unchanged. `public/night-shift/VERSION.json` records where each file came from and its hash.

## Play

- On the street, walk to the arcade machine between EmbargoAI and Smurf and press E. On the plain page, press Play near the bottom.
- WASD or arrows move during combat. Click a zombie to shoot, or press Space or Enter to aim at one automatically.
- During the clean-up, W and S drive the cart forward and back, A and D turn it.
- On a phone, drag the lower left to move and tap a zombie to shoot.
- Esc or Back closes the game.

## How it is loaded

Nothing of the game is downloaded until someone presses Play. `src/night.ts` opens it over the page, stops the street while it runs, and removes it completely on the way out. `src/tune.ts` skips position updates for hidden objects and for camp pieces that have not moved. The picture is the same, pixel for pixel, with and without it.
