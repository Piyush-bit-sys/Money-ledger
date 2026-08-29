# Money Ledger

A monthly income/expense ledger with a savings-goals tracker, built as a small React + Vite app.

Data is stored in your browser's `localStorage` (see `src/storage.js`), so it's private to whoever
opens the site on that device/browser — there's no shared backend or account system beyond the
in-app PIN screen, which is just a soft privacy gate, not real authentication.

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL it prints (usually http://localhost:5173).

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/money-ledger.git
git push -u origin main
```

(Create the empty `money-ledger` repo on GitHub first, or swap the URL for whatever name you used.)

## Publish it for free with GitHub Pages

1. In `vite.config.js`, make sure `base` matches your repo name exactly:
   ```js
   base: "/money-ledger/",
   ```
   (If your repo has a different name, or if you're using a custom domain / a
   `YOUR_USERNAME.github.io` user site, adjust or remove this — see the comment in that file.)

2. Install the deploy dependency and publish:
   ```bash
   npm install
   npm run build
   npm run deploy
   ```
   This builds the site and pushes the `dist/` folder to a `gh-pages` branch.

3. On GitHub: go to your repo → **Settings → Pages** → under "Build and deployment", set
   **Source** to "Deploy from a branch" and **Branch** to `gh-pages` / `root`. Save.

4. After a minute or two, your site will be live at:
   `https://YOUR_USERNAME.github.io/money-ledger/`

### Alternative: Vercel or Netlify
Both can deploy straight from a GitHub repo with zero config for a Vite app (they auto-detect the
build command `npm run build` and output folder `dist`). Just import the repo on either site after
pushing to GitHub — no need to set a `base` path for those.

## Notes
- Currency is set to ₹ (Indian Rupees) in `src/App.jsx` — search for `fmtMoney` if you want to change it.
- Categories (Food, Rent, etc.) are in `DEFAULT_CATEGORIES` near the top of `src/App.jsx`.
