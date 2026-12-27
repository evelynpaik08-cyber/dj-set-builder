# Segwave

A web app for early DJs. It turns a playlist into a DJ set: which song goes next, and how to mix into it.

![Segwave on a computer. Two records at the top show the song playing now and the one after it, with steps for mixing them between the records. The energy of the set and the song list are below.](docs/segwave.png)

<details>
<summary>See it on a phone</summary>

<img src="docs/segwave-phone.png" width="300" alt="The same mix on a phone, showing one step at a time.">

</details>

The songs and covers in these pictures are made up. The live site is private, but you can run Segwave on your own computer with the steps below.

- Load a public Spotify playlist, or pick songs one by one. Segwave finds each song's BPM and key.
- Pick your must-plays, a length and an energy shape. Segwave puts the set in order.
- See how to mix each song into the next, step by step, with the controls your board has.
- Drag, lock, swap or reshuffle songs, and flag the mixes that need work, then practice only those.
- Copy the set as text, or as links to paste into a Spotify playlist.

Your set is saved in your browser, so there are no accounts. No AI writes the tips. They come from a built-in list of 45 mix types.

## How it's built

Next.js, TypeScript and Tailwind, with dnd-kit for dragging songs and Vitest for automatic checks. It's hosted on Vercel.

The code is split into three parts that share one song format:

- The **backend** gets song data. It reads songs from Spotify and finds their BPM and key with ReccoBeats. Secret keys stay here and never reach the browser.
- The **brain** picks the order and the mixing tips. It compares tempo, key and energy across the whole set, and it works without the internet, so it can be tested by itself.
- The **frontend** draws the screens, on computers and phones.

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

## Where things live

| Folder | What it does |
| --- | --- |
| `src/app` | The pages. Next.js turns this folder into web addresses. |
| `src/frontend` | The pieces that make up the screens |
| `src/backend` | Gets song data |
| `src/brain` | Picks the order and the mixing tips |
| `src/shared` | The song format all three parts use, and a made-up playlist to test with |
