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
