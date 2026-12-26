# Frontend

The pieces that make up the screens.

| File | What it does |
| --- | --- |
| `SetScreen.tsx` | The home page. It remembers which transition is showing and passes it to the pieces below |
| `Logo.tsx` | The logo in the top bar. `src/app/icon.svg` is the same mark for browser tabs |
| `BeatRows.tsx` | The mix as two rows of beats, with the steps marked on top |
| `beatLines.ts` | Works out the lines in those rows |
| `Turntable.tsx` | One song on a record, with its BPM and key |
| `Cover.tsx` | A song's album cover, or a plain drawing when it has none |
| `Guide.tsx` | How to do the current mix, with the Clean, Rough and Switch buttons |
| `splitNames.ts` | Finds the song names in a tip, so they can have their song's color. Also lists the words that show in bold |
| `EnergyMeter.tsx` | The energy bar, drawn like a mixer's level meters |
| `words.ts` | DJ words the guide uses, with their meanings |
| `SongList.tsx` | The playlist, in set order. Dragging a handle moves a song (dnd-kit) |
| `tint.ts`, `useTints.ts` | Take each song's color from its album cover |
| `useSwipe.ts` | Lets a finger swipe to the next or last transition |
| `icons.tsx` | The small pictures on buttons |

Black, white and the grays live in `src/app/globals.css`.
