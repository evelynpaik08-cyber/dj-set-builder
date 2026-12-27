# Set up Segwave

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Look up real songs

Spotify needs two secret keys. Copy the Client ID and Client Secret from your app in the [Spotify dashboard](https://developer.spotify.com/dashboard) into a new file called `.env.local`. Git ignores that file, so the keys stay off GitHub.

```
SPOTIFY_CLIENT_ID=paste-it-here
SPOTIFY_CLIENT_SECRET=paste-it-here
```

Restart `npm run dev`, then open these addresses. `view=text` shows a plain list to read. Without it, you get the data the screens use.

- A public playlist: `http://localhost:3000/api/playlist?view=text&link=PASTE_A_PLAYLIST_LINK`
- One song: `http://localhost:3000/api/search?view=text&q=losing it fisher`

To switch playlist links off, set `PLAYLIST_LINKS=off`.

## Run the automatic checks

```bash
npm test
```
