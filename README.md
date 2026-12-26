# Royal Kitchen

To just view the site, double-click `royal-kitchen.html`. Do not open the source `index.html`: it stays blank without the dev server.

## Commands
- `npm install` — install dependencies
- `npm run dev` — start local dev server
- `npm run build` — build `dist/` and regenerate offline `royal-kitchen.html`
- `npm run preview` — preview the production build locally
- `npm test` — run unit tests for cart validation, routing, and WhatsApp checkout

## Editing Content
Menu, prices, and business contacts are managed in `src/config.js`. After editing, run `npm run build` again.

## Deployment
- **Vercel**: import the folder's Git repo (settings configured in `vercel.json`).
- **Netlify**: import the folder's Git repo (settings configured in `netlify.toml`), or run `npm run build` and drag-and-drop `dist/`.
- After deploying to your live domain, update the placeholder URL in `public/sitemap.xml` and uncomment the `Sitemap:` line in `public/robots.txt`.
