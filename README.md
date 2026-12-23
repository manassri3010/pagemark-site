# pagemark-site

The marketing site for Pagemark, private legal AI for Indian law firms.

Plain static files: `index.html`, `styles.css`, `main.js` and `assets/`. No framework and no build step.

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Hosted on Vercel as a static site. Every push to `main` redeploys.

## Pilot form

The form posts JSON to FormSubmit's AJAX endpoint. No account, cookies or analytics.

## Fonts

Newsreader and Inter are self-hosted from Fontsource (SIL Open Font License, see `assets/fonts/`). `newsreader-rupee-opsz-normal.woff2` is a one-glyph subset of Newsreader's latin-ext file so the ₹ sign renders in Newsreader without loading the full extended set.

## Code

The product itself lives at https://github.com/manassri3010/privatecounsel.
