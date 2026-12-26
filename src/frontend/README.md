# Frontend

The pieces that make up the screens.

| File | What it does |
| --- | --- |
| `SetScreen.tsx` | The home page. It remembers which transition is showing and passes it to the pieces below |
| `Turntable.tsx` | One song on a platter that turns as you move through the set |
| `Cover.tsx` | A song's album cover, or a drawn one when it has none |
| `Guide.tsx` | How to do the current mix, with the Clean, Rough and Switch pads |
| `EnergyFader.tsx` | The energy line, with the crossfader and arrows under it |
| `energyCurve.ts` | Works out the shape of the energy line |
| `SongList.tsx` | The playlist, in set order |
| `Wordmark.tsx`, `icons.tsx` | The logo and the small pictures on buttons |

Colors live in `src/app/globals.css`.
