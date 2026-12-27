# Segwave

Segwave turns a playlist into a DJ set. It orders the songs by BPM, key and energy, then shows early DJs how to mix each one into the next.

![Segwave on a computer. Two records at the top show the song playing now and the one after it, with steps for mixing them between the records. The energy of the set and the song list are below.](docs/segwave.png)

The songs and covers in this picture are made up.

## The problem

Early DJs know the basics, but get stuck on two things: which song goes next, and how to get into it. Segwave answers both on one screen, so you leave with a set you can practice.

## What it does

- **Builds the set.** Load a playlist or pick songs one by one. Choose your must-plays, a length and an energy shape, and Segwave fills in the rest.
- **Shows how to mix each pair.** The steps sit on a drawing of the two songs' beats, so you see when to do each move. Pick your DJ board from 14 common ones, and the steps name the controls it has.
- **Lets you take over.** Drag, lock, swap or reshuffle songs, or switch to a different mix.
- **Helps you practice.** Flag the mixes that need work, then practice only those.
- **Copies out.** Copy the set as text, or as links to paste into a Spotify playlist.

## How it picks the order

The best next song isn't always the best choice for the whole set, because an easy pick now can leave a bad jump later. So Segwave scores complete sets instead of choosing one song at a time.

Each set gets penalty points for problems, in this order of importance:

1. **BPM:** songs more than 8% apart in speed are a last resort. Half and double time count as a match, so 75 and 150 BPM work together.
2. **Energy:** the set should follow the chosen shape, without big jumps.
3. **Key:** keys that clash cost points. Segwave compares them with the Camelot wheel, the key chart DJs use.
4. **Sound and variety:** similar songs sit together, and the same artist doesn't play twice in a row if it can be avoided.

There are too many possible sets to try them all, so it uses *simulated annealing*. It starts with a random set and makes small changes, accepting some worse ones early on so it doesn't get stuck. It tries up to 200,000 changes from five starting points and keeps the best set. The code is in [`order.ts`](src/brain/order.ts) and [`score.ts`](src/brain/score.ts).

## Decisions behind it

- **No AI in the app.** Mixing tips come from a built-in list of 45 mix types with rules for when each one fits. That costs nothing to run, and every tip can be checked.
- **Key counts more than similar sound.** Long blends are easier for early DJs, and they sound best when the keys fit.
- **Less to read.** Labels rating how well two songs fit were cut because they crowded the screen. Clean and Rough buttons became one "Needs work" flag.
- **Steps on the beats.** The steps used to be a block of text in the middle of the screen. After comparing five mockups, they moved onto the beats, where they happen.

## How it's built

Next.js, TypeScript, Tailwind and dnd-kit, with more than 140 automatic checks in Vitest. The code has three parts that share one song format:

| Folder | What it does |
| --- | --- |
| [`src/backend`](src/backend) | Gets songs from Spotify, and their BPM and key from ReccoBeats. Secret keys never reach the browser. |
| [`src/brain`](src/brain) | Picks the order and the mixing tips. It works without the internet, so it can be tested by itself. |
| [`src/frontend`](src/frontend) | Draws the screens for computers and phones, and saves the set in the browser. |

I directed the product and design: who it's for, what it does, how it looks and what got cut. The code was written with Claude Code, an AI coding tool.

## What's next

The scoring numbers are a starting point. The next step is to plan a real set with Segwave and adjust them by ear.

## Try it

The live site is private, but you can [run it on your computer](docs/setup.md). It comes with a made-up sample playlist, so you don't need any keys.
