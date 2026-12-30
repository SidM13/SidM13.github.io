# sidm13.github.io

Two independent portfolio sites, deployed together to GitHub Pages.

| URL | Source | Stack |
|---|---|---|
| https://sidm13.github.io/ | [`portfolio-v3/`](portfolio-v3/) | React, TypeScript, Tailwind CSS, Vite |
| https://sidm13.github.io/version6/ | [`version6/`](version6/) | The previous homepage, archived from commit `0bce34b` |

Each site has its own `package.json`, lockfile and Vite config. They share no code.

## Deployment

`.github/workflows/pages.yml` builds both sites, combines them into `_site/`, and tests the result in a browser. Pull requests stop there. Pushes to `main` also deploy.

Files the old homepage served from the root, such as `/resume.pdf` and `/certificates/…`, are still published at those URLs. They come from `version6/public/`.

## Run everything locally

```bash
(cd portfolio-v3 && npm ci && npm run check)
(cd version6 && npm ci && npm run build && npm run test:sites)
node scripts/assemble-site.mjs && node scripts/verify-site.mjs
npm install --no-save --no-package-lock playwright@1.63.0 && npx playwright install chromium
node scripts/smoke-test.mjs                            # tests _site/
node scripts/smoke-test.mjs https://sidm13.github.io   # tests the live sites
```

## Updating the homepage

`portfolio-v3/` started as a copy of [`SidM13/Portfolio-V3`](https://github.com/SidM13/Portfolio-V3) at `349af0a`. That repository still deploys separately to https://sidm13.github.io/Portfolio-V3/, so a change made in one does not appear in the other.
