# pagemark-site

The marketing site for Pagemark, private legal AI for Indian law firms. Live at https://pagemark-ai.vercel.app.

Vite + React, with Motion for the hero chart. The build prerenders the page to static HTML and React hydrates it, so Vercel serves plain files. The previous static version is tagged `v-static-1`.

## Run locally

```sh
npm install
npm run dev       # development server
npm run build     # static build in dist/, prerendered
npm run preview   # serve the build
```

## Layout

- `src/components/HeroChart.jsx`: cost-per-lawyer chart (drag, hover or arrow keys).
- `src/data/costs.js`: the numbers behind the chart and where each comes from.
- `src/components/HowItWorks.jsx` and `src/how/stack.js`: the exploded stack. The artwork and its loop are SVG and CSS; React only holds the selected step.
- `src/components/PilotForm.jsx`: the pilot request form. It posts JSON to FormSubmit's AJAX endpoint. No account, cookies or analytics.

## Fonts

Inter is self-hosted through `@fontsource/inter`. The page makes no third-party requests apart from the form submission.

## Code

The product itself lives at https://github.com/manassri3010/privatecounsel.
