# Segwave

A web app for early DJs. It turns a playlist into a DJ set: which song goes next, and how to mix into it.

Segwave is still being built. Right now it's an empty page that proves publishing works.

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

Restart `npm run dev`, then open these addresses. `view=text` shows a plain list to read. Without it, you get the data the screens will use.

- A public playlist: `http://localhost:3000/api/playlist?view=text&link=PASTE_A_PLAYLIST_LINK`
- One song: `http://localhost:3000/api/search?view=text&q=losing it fisher`

To switch playlist links off, set `PLAYLIST_LINKS=off`.

## Try the suggested order and mixing tips

Until there are screens, this address shows a suggested set as plain text, with a mixing tip between each pair of songs: `http://localhost:3000/api/set`. It uses a made-up playlist, so it needs no keys. Add any of these to the address, starting with `?` and joined with `&`:

- `link=PASTE_A_PLAYLIST_LINK` uses a real playlist
- `shape=slow-build`, `shape=waves` or `shape=high-energy`
- `minutes=45`
- `must=Rumble,Losing It` keeps those songs in the set
- `shuffle=1` shows another order. Try 2, 3 and so on for more
- `board=ddj-flx2` writes the tips for that board. The usual one is `ddj-flx4`, and `board=other` uses only basic controls

## Run the automatic checks

```bash
npm test
```

## Where things live

| Folder | What it does |
| --- | --- |
| `src/app` | The pages. Next.js turns this folder into web addresses. |
| `src/frontend` | The pieces that make up the screens |
| `src/backend` | Gets song data |
| `src/brain` | Picks the order and the mixing tips |
| `src/shared` | The song format all three parts use, and a made-up playlist to test with |
