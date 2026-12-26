# Portfolio of Ghulam Husnain

A personal site: one page with selected work, and a case study for each of four projects.
https://portfolio-beta-gold-26.vercel.app/

## How it is built

- Plain HTML, CSS and JavaScript, built with Vite 5. No framework.
- The room with the desk and the lamp is a three.js scene (`src/scene/`). One canvas is used for the first screen, the projects and the contact section.
- Without WebGL the page shows a picture of the figure, and the projects as a normal list.
- Case studies are hash routes (`#millos`, `#olli`, `#wearism`, `#toolvio`), so the browser's Back button works. See `sync` in `src/site.js`.
- Dark by default, with a light theme on the button. Reduced motion is respected.

## Run it

```bash
npm install
npm run dev       # development server
npm run build     # production build, into dist/
npm run preview   # serve the build
```

## Folders

```text
index.html                all the text, the case studies and the share tags
public/                   images, icons, share image, résumé
src/opening.js            the hopping lamp shown while the desk loads
src/site.js               scroll, layout, theme, links, case pages, scroll bar
src/sections.js           the agent loop, the timeline and the tools map
src/scene/                the 3D room, lamp, wall and desk
src/styles/site.css       colours, top bar, first screen, projects
src/styles/sections.css   the sections below, and the case pages
```

The site address is set in `vite.config.js`.

## Deploy

Vercel builds and deploys the `main` branch.
