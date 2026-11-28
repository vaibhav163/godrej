# Godrej Properties Projects — Authorized Channel Partner (React)

A lead-capture showcase website for **Godrej Properties** projects in Delhi
NCR: 34 projects across Noida (8), Greater Noida (5), Gurgaon (18) and Delhi
(3), with project detail pages, city landing pages, enquiry forms, a lead
popup and full SEO plumbing. Domain: **not fixed yet** — the build uses the
placeholder `https://example.com` (see `README-DEPLOY.md` for the one-line
change).

This is an **authorized channel partner** website — it is not the official
Godrej Properties website (godrejproperties.com).

## Stack

- Vite 5 + React 18 + react-router-dom 6 (SPA, clean URLs)
- Data pipeline: `tools/prep-data.py` builds `projects-data.json` from the
  verified official-site inventory and downloads/converts the official
  project images to WebP; `node tools/gen-data.mjs` then generates
  `src/data/projects.js`, `public/sitemap.xml`, `public/robots.txt`,
  `public/_headers`, `vercel.json` and the homepage ItemList in `index.html`.
- Forms send via EmailJS (shared channel-partner account, configured in
  `src/config.js`) with a WhatsApp fallback; contact number +91 87997 56026.

## Compliance notes

- Prices and RERA numbers are exactly as published on godrejproperties.com
  (researched 2026-11-26; audit copy in `research_notes/godrej-group/`).
- Projects without a published price show "Price on Request".
- **Godrej Arden's RERA is intentionally blank**: the official Arden page
  prints a number identical to Godrej Majesty's (an official-site copy
  error), so the site shows a re-verification note instead.
- Four projects had no official images and use branded "photo coming soon"
  placeholders: The Plaza at Godrej Woods, Godrej Summit, Godrej Astra,
  Godrej Verano.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```
