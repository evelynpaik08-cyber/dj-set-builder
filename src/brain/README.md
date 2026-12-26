# Brain

Picks the song order and the mixing tips. It only works with songs it's given, so it can be checked with Vitest without the internet.

| File | What it does |
| --- | --- |
| `order.ts` | The front door. `suggestOrder` builds a set, `reshuffle` finds another order for the same songs, and `swapOptions` finds better songs for one spot |
| `score.ts` | Gives a whole set penalty points. Change the numbers here to change what the order cares about |
| `match.ts` | Compares two songs: tempo, key, shared artists |
| `shapes.ts` | The three energy shapes |
| `tips.ts` | The front door for tips. `suggestTips` recommends a mix for each pair of songs, `switchTip` offers a different one, `updateTips` fills in new pairs after songs move, `editTips` rechecks the pairs of a corrected song, and `regearTips` picks again for another board |
| `mixTypes.ts` | The 45 mix types: when each one fits, and its words |
| `mixShapes.ts` | What each mix type does to the volume and bass, beat by beat, so the screen can draw it |
| `stepGroups.ts` | Sorts a tip's steps by when they happen: before the mix, on a beat, or any time |
| `gear.ts` | What each board can do, so tips only name controls the DJ has |

To reshuffle a set, call `reshuffle` with the ids of its locked songs, the pairs to keep together in `keptPairs`, and every order already shown in `alreadyShown`. It keeps every song, and locked songs and kept pairs stay in their spots.

Tips stay varied only if the app remembers them. Keep a list of every `mix` a person has been shown, and pass it in as `shown`.

21 of the mix types need a part the app can't hear, such as a drums-only section. They appear only when that part is listed in the song's `parts`.

Two songs that blend easily (tempos within 3% and matching keys) get a blend. They get a cut only at a big moment: when the next song is loud, or the energy is clearly rising. Big moves such as a spinback always wait for a big moment. In `mixTypes.ts`, `bigMomentOnly` and `notForEasyPairs` mark which mixes follow this.
