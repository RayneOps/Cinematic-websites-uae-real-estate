# ATELIER NOVA

An independent RayneOps demonstration of a fictional architecture and interiors studio. Project stories, locations, specifications and years are illustrative. Unsplash photographs accompany the concepts under the [Unsplash license](https://unsplash.com/license). See [image sources](IMAGE-SOURCES.md) for the individual image URLs.

## Local development

Use Node.js 20.9 or later and npm.

```sh
npm ci
npm run dev
```

The development server defaults to port 3000.

## Quality checks

```sh
npm run lint
npm run typecheck
npm run build
```

## Deployment

Deploy this directory as a Next.js project on Vercel or another Node.js host. Configure `SITE_URL` as the full public origin (for example, `https://studio.example.com`) at build time for canonical and Open Graph URLs. Vercel’s production project URL is used automatically when available and `SITE_URL` is unset.

For a self-managed server, run `npm ci`, then `npm run build` and `npm start`. Set `PORT` if your host requires a different port. The app uses Next.js’ server image optimization and does not require a database, credentials or an external form provider.

## Structure

- `app/` contains the home, portfolio, project detail, studio, services, contact and 404 routes.
- `components/` contains shared layout and photography, cards, the filter controls, image viewer and enquiry form.
- `data/` contains typed project and service content plus shared metadata configuration.
- `public/` contains local photographs and typefaces. Font licences are included with the fonts.

The contact form validates in the browser and confirms when the required fields are complete. It has no submission endpoint and does not send or persist enquiry details. Contact information on the site is fictional.
