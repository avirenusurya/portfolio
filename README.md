# Surya's street

My portfolio is a street you can walk along: [suryaaaaa.vercel.app](https://suryaaaaa.vercel.app). Each building is a project.

- **[Rooost](https://rooost.vercel.app)**: a calm task board (personal)
- **[EmbargoAI](https://embargoai.vercel.app)**: one shared memory for AI tools (hackathon)
- **[Smurf](https://github.com/avirenusurya/smurf)**: traces a face photo to a public post (hackathon)

The arcade machine plays Night Shift, a small zombie game. For the same projects without the walking, there is a [plain page](https://suryaaaaa.vercel.app/read/).

## Controls

| | |
|---|---|
| Walk | Arrow keys or A and D |
| Jump | Space |
| Go in, play | E |
| Leave | Esc |
| Change the look | 1 to 5, or the round button at the top |
| Sound | M |

On a phone, use the buttons on the screen.

## How it is made

The whole street is drawn by code, with no art library or downloaded models. The only images on it are the projects' own screenshots. `src/flat/` draws the street on a 2D canvas, and one WebGL2 shader per look turns that into ink, print, paint, pixels or paper. The site is static, built with Astro and TypeScript.

- `src/content.ts`: all the words and links
- `src/flat/`: the street, its people, the rooms and the five looks
- `src/pages/index.astro`: the street page
- `src/pages/read.astro`: the plain page
- `src/night.ts`, `src/tune.ts`: open Night Shift and save it some work each frame. See [NIGHT-SHIFT.md](./NIGHT-SHIFT.md)

## Run it

Needs Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Vercel builds every push to `main`.
