# Segwave

A web app for early DJs. It turns a playlist into a DJ set: which song goes next, and how to mix into it.

The [PRD](https://claude.ai/artifact/JEQTBWPdNnXaDYnAEbc6dK) lists every feature, what's out of version 1, and the build order. Read the parts that matter before planning or building a feature. If you can't open it, ask me instead of guessing.

## Modes

- **"Plan mode":** don't code. Only plan, explain and answer questions.
- **"Build mode":** build without asking my permission at every step.
- **No mode named:** explain the plan simply and wait for my OK before coding.

## Working with me

- I'm learning to code, so explain things simply.
- Build one feature at a time. After each one, tell me what changed, how to test it, and one concept to learn from it. In build mode, keep going without waiting for a reply.
- Be honest when an idea is overdone or wouldn't be useful.
- Put each change on its own branch and open a pull request. I do the merging.

## Tools and folders

- Next.js, TypeScript, Tailwind, dnd-kit (dragging songs) and Vitest (automatic checks), hosted on Vercel.
- Keep three parts in separate folders: the **frontend** (screens), the **backend** (gets song data) and the **brain** (picks the order and the mixing tips).
- All three use the same song format. Don't change it in only one place.
- Add a Vitest check whenever you change how the brain works.

## Firm rules

- No AI features in the app. Mixing tips come from the built-in inventory linked in the PRD.
- Secret keys never go in the repo, which is public. Use environment variables, and never send keys to the browser.

## Design

Dark, minimal, one accent color, clear and concise. It should feel like DJ gear, not a generic dashboard, and work on phones.

- Use the Impeccable skill for any screen or design work.
- **The DJ style comes first.** If a skill's advice disagrees with it, follow the DJ style.
- When I type `/impeccable critique`, review the screen I name and report what you find. Don't change it until I say so.

Also follow these ideas, adapted from [Mixxx's design philosophy](https://github.com/mixxxdj/mixxx/wiki/ux_design_philosophy) (Mixxx is free DJ software):

- **Don't fix a design problem by adding a setting.** Look for a simpler design first.
- **Keep what people need while mixing within easy reach.** Everything else can take an extra step.
- **Give people less to keep track of,** so they don't change something by accident.
- **Work the way DJ gear already works,** unless there's a good reason not to.
- **Don't assume everyone has my setup.** Think about other boards, music and skill levels.
