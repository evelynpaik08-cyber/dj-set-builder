# Brain

Picks the song order and, later, the mixing tips. It only works with songs it's given, so it can be checked with Vitest without the internet.

| File | What it does |
| --- | --- |
| `order.ts` | The front door. `suggestOrder` builds a set, and `swapOptions` finds better songs for one spot |
| `score.ts` | Gives a whole set penalty points. Change the numbers here to change what the order cares about |
| `match.ts` | Compares two songs: BPM gap, key match, shared artists |
| `shapes.ts` | The three energy shapes |
| `plainText.ts` | Turns a set into a list to read, until there are screens |

To reshuffle, call `suggestOrder` again with the sets already shown in `alreadyShown`.

Still to come: the mixing tips.
