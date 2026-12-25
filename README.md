# Ceramica

A 3D tile visualiser. Walk through a furnished room in the browser and see a real tile on the floor in true colour, with real light and reflections. It runs on phones, tablets and laptops, and needs no app or account.

The product plan is in [PRD.md](PRD.md); how the visualiser itself should work is in [docs/PRD-visualiser.md](docs/PRD-visualiser.md). Why things are built the way they are is in [docs/decisions.md](docs/decisions.md). Every asset and its licence is in [docs/licences.md](docs/licences.md).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
npm install
npm run dev        # opens a live-reloading copy at http://localhost:5173
```

## Checks

```sh
npm run typecheck  # TypeScript, strict
npm run lint       # oxlint
npm test           # unit tests for the pure rules (tile layout, collision, camera, walls, colour, photo checks)
npm run build      # the finished site, in dist/
npm run e2e        # browser tests on phone, tablet and laptop sizes (needs the build)
npm run check      # all of the above, in order
```

The first time you run the browser tests, install their browser with `npx playwright install chromium`. Locally they use Google Chrome and your graphics card.

GitHub can run the same checks, but only when you start them: the **Actions** tab of the repository, then **CI**, then **Run workflow**.

## Screenshots

```sh
npm run build
npm run shots -- mylabel   # phone, tablet and laptop pictures in shots/mylabel/
```

## How the code is laid out

| Folder | What is in it |
|---|---|
| `src/data` | Rooms, furniture, tiles and credits as plain data. A room is a kind (bedroom, living, kitchen, bathroom) in a size (cosy, spacious, grand), one file each in `src/data/rooms/`, listed in `rooms/index.ts`; change one there, or add a tile in `tiles.ts`; the engine needs no change. A room opens directly with `?room=<id>`, for example `?room=bedroom-grand`, in the address. |
| `src/engine` | The 3D scene: room, light, reflections, furniture, effects. |
| `src/tiles` | Pure tile maths: layout, cuts, which marble face goes where. |
| `src/controls` | Input, camera and collision. |
| `src/ui` | The interface: tile card, colour check, credits, messages. |
| `tests` | Browser tests (Playwright). Unit tests sit next to the code as `*.test.ts`. |
| `scripts` | Asset preparation, licence list, test server, screenshots. |
| `scripts/own-models` | Python scripts that build our own bedroom, bathroom, kitchen and Japandi models. Only needed to change one of them. |
| `public/assets` | Models, tile pictures and the garden view, prepared by `npm run assets` and `npm run own-models`. Fonts come from the Fontsource packages and are bundled by the build. |

## Put it online with Vercel

The site is a set of static files, and everything it needs is in the build, so anyone can open it and all models load.

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New… → Project**.
3. Find **botprogrammer/ceramica** in the list and click **Import**. If it isn't listed, follow the link under the list to let Vercel see that repository.
4. Leave the settings as they are. `vercel.json` already sets the framework (Vite), build command (`npm run build`) and output folder (`dist`).
5. Click **Deploy**. After about a minute you get a link such as `ceramica.vercel.app`.

After that, every push to `main` updates the site by itself, and every other branch gets its own preview link. `vercel.json` also sends the security headers (the site may load files only from itself) and keeps models cached on visitors' devices.

To use your own domain: in the project on Vercel, open **Settings → Domains** and add it. Vercel shows the DNS record to set at your domain provider.

## Rules for working on it

See [CLAUDE.md](CLAUDE.md).
