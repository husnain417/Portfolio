# Portfolio of Ghulam Husnain

A personal site: a home page with selected work, and a case study for each of four projects.
https://portfolio-beta-gold-26.vercel.app/

## How it is built

- React 18 and Vite 5, plain JavaScript and plain CSS.
- Prerendered at build time: `scripts/prerender.mjs` renders the app into `dist/index.html`, and the browser hydrates it.
- The stack of layers on the home page is a three.js scene (`src/lib/scene.js`), loaded after the page. An SVG drawing is shown until then, and stays if WebGL is missing or fails. Add `?nogl` to the address to see the SVG.
- Case studies are hash routes (`#millos`, `#olli`, `#wearism`, `#toolvio`), handled by `src/hooks/useNavigation.js` without a router library.
- Light by default, with a dark theme on the button. Reduced motion is respected.

## Run it

```bash
npm install
npm run dev       # development server
npm run build     # production build with prerender, into dist/
npm run preview   # serve the build
```

## Folders

```text
index.html          page head: title, share tags, theme script
public/             images, icons, share image, résumé
scripts/            prerender step
src/components/     React components
src/data/           the text and project data
src/hooks/          navigation, project highlight, 3D scene loading
src/lib/            3D scene, SVG stack, diagrams, phone screens, sync demo rules
src/styles/         CSS split by area
```

## Change the content

- `src/data/profile.jsx`: name, navigation, hero, experience, about, contact.
- `src/data/projects.js`: project cards and the list of more projects.
- `src/data/cases.jsx`: case study pages.
- `src/data/layers.js`: which layers of the stack each project uses.
- `src/data/pictures.js`: project pictures. Each needs `public/img/<name>.webp` and a 960px wide `<name>-960.webp`.

The title, description and share tags are in `index.html`. The site address is set in `vite.config.js`.

## Deploy

Vercel builds and deploys the `main` branch.
