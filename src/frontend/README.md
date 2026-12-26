# Frontend

The pieces that make up the screens.

| File | What it does |
| --- | --- |
| `App.tsx` | Goes from one screen to the next: load, set up, then the set |
| `LoadScreen.tsx` | Two empty decks and a place for a playlist link |
| `songData.ts` | Asks the backend for a playlist or a search, and makes a song from what someone types |
| `saved.ts` | Remembers everything in the browser, so a refresh loses nothing |
| `SetupScreen.tsx` | Must-plays, set length and energy shape |
| `SetScreen.tsx` | The set. It remembers which transition is showing and passes it to the pieces below |
| `AddSong.tsx` | Search for a song, or type one in |
| `SwapSong.tsx` | The best songs to put in one spot instead |
| `SongChoices.tsx` | The list of songs that adding and swapping share |
| `GearPicker.tsx` | Asks which board someone plays on |
| `CopySet.tsx`, `setList.ts` | Copy the set as text or as Spotify links |
| `Stage.tsx` | The layout that all three screens share |
| `EmptyDecks.tsx` | The beats and decks before there is a set |
| `Spotify.tsx` | The Spotify logo with a link back, which its design rules ask for |
| `Logo.tsx` | The logo in the top bar. `src/app/icon.svg` is the same mark for browser tabs |
| `Guide.tsx` | How to do the current mix: its name, its beats, and its steps hanging from the beats |
| `BeatRows.tsx` | The mix as two rows of beats, with a line where each step starts |
| `placeWords.ts` | Finds room for each step's words under its line |
| `beatLines.ts` | Works out the lines in those rows |
| `Turntable.tsx` | One song on a record, with its BPM and key |
| `Cover.tsx` | A song's album cover, or a plain drawing when it has none |
| `splitNames.ts` | Finds the song names in a tip, so they can have their song's color. Also lists the words that show in bold |
| `Practice.tsx` | Going through only the flagged mixes: the list, the two answers and the end screen |
| `SplitNote.tsx` | The note with Undo, for when a move splits up a flagged mix |
| `EnergyMeter.tsx` | The energy bar, drawn like a mixer's level meters |
| `words.ts` | DJ words the guide uses, with their meanings |
| `SongList.tsx` | The playlist, in set order. Dragging a handle moves a song (dnd-kit) |
| `SongEditor.tsx` | A song's details, opened with its pencil |
| `tint.ts`, `useTints.ts` | Take each song's color from its album cover |
| `useSwipe.ts` | Lets a finger swipe to the next or last transition |
| `icons.tsx` | The small pictures on buttons |

Black, white and the grays live in `src/app/globals.css`.
