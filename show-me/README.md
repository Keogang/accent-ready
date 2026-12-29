# Show me

A picture-touching game for early receptive vocabulary, in English or Spanish. The game asks for a
picture ("Show me the ball"), and the child touches it among two to four choices. Correct first
touches start a sensory reward: race cars, falling balls, a marble run or bubbles.

## Running it

There is no build step. Serve this folder and open the printed address:

```bash
cd show-me
python3 -m http.server 8000
```

## Files

- `words.js`: the 137 words, their groups, and pairs that must never share a screen
- `pics.js`: the object pictures, embedded as data
- `photos/`: real photos, one for each word (`photos/ball.jpg`). They are not in this repository, so
  Photos mode needs your own square pictures here. Credits for the hosted game are in `photo-credits.csv`.
- `actions.js`: the 25 action drawings, one function for each action
- `stage.js`: the rewards and sound effects
- `game.js`: trials, scoring, word selection, progress and settings
- `index.html`, `style.css`: the page

## Scoring

A set has five requests. Only the first touch counts, and a touch after a hint counts as a miss.
Practice mode gives hints; Check mode does not. A word counts as known when at least three of its
last four first touches are correct. Drawings and photos are
tracked separately. Progress stays in the browser and holds no names.

## Drawings and photos

Every card in a turn uses the same kind of picture. `NO_PHOTO` in `words.js` lists words without a
clear photo, and `PHOTO_CLASH` lists photos that must never share a screen. If photos fail to load
during a set, the rest of the set uses drawings.

## Credits

The object pictures are Microsoft Fluent Emoji 3D (MIT License, Copyright (c) Microsoft Corporation).
