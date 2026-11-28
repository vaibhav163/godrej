# Deploy — Godrej Properties channel-partner site

The `dist/` folder in this package is the ready-to-deploy build.

**Option A (simplest, like the other sites):** upload the *contents* of
`dist/` to the root of the GitHub repo connected to Vercel for the domain,
and Vercel will serve it as a static site (the `vercel.json` inside `dist/`
carries the SPA rewrite + security headers).

**Option B:** push the whole source repo (without `node_modules`) and let
Vercel build it — framework preset "Vite", build command `npm run build`,
output directory `dist`.

## ⚠️ BEFORE GOING LIVE — set the real domain (one-line change)

The domain for this site is **not fixed yet**, so the build uses the
placeholder `https://example.com`. When the domain is decided:

1. In `src/config.js`, change `SITE.url` from `"https://example.com"` to the
   real domain (one line — canonicals, Open Graph and schema read from here).
2. In `tools/gen-data.mjs`, change `BASE` the same way, then run
   `node tools/gen-data.mjs` (regenerates the sitemap, robots.txt and the
   homepage project list with the real domain).
3. In `index.html`, replace the remaining `https://example.com` occurrences
   (canonical, OG tags and the JSON-LD block).
4. Rebuild: `npm run build`, and deploy the new `dist/`.

## After deploy

- Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
- Send one real test enquiry from the live site and confirm it lands in the
  EmailJS inbox (shared account: service `service_fkmfynb`, template
  `template_bdjcyq6`).
- The lead popup appears ~6 seconds after landing, once per session, on the
  home, project and city pages.
- Analytics: paste GA / Google Ads / Meta Pixel IDs into `src/config.js`
  (`gaId`, `googleAdsId`, `metaPixelId`) and rebuild — trackers load only
  after cookie consent.
