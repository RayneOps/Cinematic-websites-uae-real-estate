# Maison Azure

Maison Azure is a fictional luxury hospitality demonstration by RayneOps. The independent Next.js application uses local, generated hospitality imagery and locally hosted fonts.

## Develop

Use Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use `npm run lint`, `npm run typecheck` and `npm run build` to verify changes.

## Deploy

Deploy the application as a Next.js service on a Node-compatible host. Set `SITE_URL` to the full public origin for both build and runtime so social-image URLs resolve to that deployment.

```sh
npm ci
export SITE_URL=https://your-domain.example
npm run build
npm run start -- --hostname 0.0.0.0
```

The contact page reads enquiry preferences from its URL, so use a Next.js runtime rather than a static export. The app requires no credentials. The submission adapter in `lib/enquiry.ts` returns a demonstration state in the browser without sending or persisting form data. A production booking integration would use a secure server endpoint and validate the same inputs on that server.
