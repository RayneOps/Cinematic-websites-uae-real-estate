# ÉLAN Estates

A fictional luxury real estate demonstration by RayneOps. The site presents three illustrative Dubai residences with original, generated architectural imagery. Locations are real. The listings, prices, availability and floor plans are fictional.

## Local development

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage with featured residences, developments and neighbourhoods |
| `/collection` | Curated collection with location, type, price and bedroom filters |
| `/residences/the-palm-house` | Palm Jumeirah villa |
| `/residences/the-observatory` | Downtown Dubai penthouse |
| `/residences/maison-maree` | Jumeira Bay Island residence |
| `/about` | Brand story and design philosophy |
| `/contact` | Demo enquiry and viewing request |

Use `?location=Palm%20Jumeirah` on the collection to preselect a neighbourhood. The enquiry route accepts a `property` slug and optional `intent=viewing`.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
```

## Deployment

On Vercel or another Next.js-compatible host, use the Next.js preset and set `SITE_URL` to the full HTTPS origin so social images resolve against the deployed domain. The application uses the Next.js server for query-aware routes and image optimization.

For a Node server, define the production origin during the build and provide it when starting the server.

```sh
npm ci
export SITE_URL=https://your-domain.example
npm run build
npm run start
```

The default port is 3000. Set the host's `PORT` environment variable to use a different port.

## Form integration

The demo validates the enquiry in the browser, shows a confirmation and clears the fields. It does not send or store data. `components/enquiry-form.tsx` marks the point to call a future server-side handler. Implement server-side validation and CRM delivery before changing the initiation button or confirmation to say the enquiry was sent. Keep integration credentials on the server.

The locally hosted Cormorant Garamond and Manrope fonts are distributed under the SIL Open Font License. License texts are included in `public/fonts`.
