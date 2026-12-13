# RayneOps

A corporate website and three fictional, interactive portfolio demonstrations in one Next.js App Router application. The root uses TypeScript and Tailwind CSS on Node.js 24.

## Run from the repository root

```sh
npm ci
npm run dev
```

The default development port is 3000. Run the production checks and server with:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Routes

| Experience | Entry | Subpages |
| --- | --- | --- |
| RayneOps | `/` | `/work`, `/services`, `/about`, `/founder`, `/contact` |
| ÉLAN Estates | `/work/real-estate` | `collection`, `residences/[slug]`, `about`, `contact` |
| ATELIER NOVA | `/work/architecture` | `projects`, `projects/[slug]`, `studio`, `services`, `contact` |
| MAISON AZURE | `/work/hospitality` | `stays`, `stays/[slug]`, `experiences`, `dining`, `gallery`, `our-story`, `contact` |

Subpages for each demo are relative to its entry route. Existing enquiry and filter query strings still work under the new prefixes. For example, `/work/real-estate/collection?location=Palm%20Jumeirah` preselects a location.

## Source layout

- `app/(flagship)/` contains the corporate routes and stylesheet. `components/` and `lib/` contain the flagship UI and content.
- Each other route group in `app/` delegates to the corresponding source under `demos/`. Separate root layouts preserve each brand’s global CSS, fonts and navigation. Navigation between root layouts loads a new document.
- `demos/` holds each demo’s page, component and data source, plus its local fonts and attribution. All three use the root dependencies and configuration.
- `public/demos/<demo>/` holds the photos and icons served by the root app.
- `public/brand/founder-portrait.webp` is the shared founder image. Replace the temporary graphic with an approved photograph and update its alt text in `components/founder-intro.tsx`. Use a portrait crop with the subject near the centre so it also works as a square thumbnail.

## Vercel

Create one Vercel project using the repository root and the **Next.js** framework preset. The root `vercel.json` uses `npm ci` and `npm run build`. Leave the output-directory override unset so Vercel can package the Next.js server and its static assets. The dynamic routes and image optimiser use the Next.js runtime.

No environment variables or credentials are required. Set optional `SITE_URL` to the full public HTTPS origin for canonical and social metadata. When omitted, the app uses Vercel’s `VERCEL_PROJECT_PRODUCTION_URL` if available and `http://localhost:3000` for local development.

## Enquiries

The corporate form validates inputs and prepares a brief in the browser. Visitors can copy it. It has no transmission endpoint or storage. The demo enquiries retain their original simulated behavior. See each demo’s README for its specific enquiry flow.
