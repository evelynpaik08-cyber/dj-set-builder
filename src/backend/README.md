# Backend

Gets song data: a Spotify link or a search goes in, and songs with BPM, key and energy come out. Secret keys are only used here, never in the frontend.

| File | What it does |
| --- | --- |
| `songData.ts` | The front door. Combines the two sources into the shared song format |
| `spotify.ts` | Reads playlists and searches for songs. Needs the two Spotify keys |
| `reccobeats.ts` | Finds each song's BPM, key and sound |
| `errors.ts` | The messages people see when a lookup fails |
| `respond.ts`, `plainText.ts` | Turn results into data for the screens, or a list to read |

The web addresses are `/api/playlist` and `/api/search`, in `src/app/api`.

GetSongBPM was tested as a backup and left out. It had none of the 8 songs ReccoBeats missed in a 100-song EDM playlist, and 1 of 31 others from the same playlist.
