# GreenKidSA app frontend

This folder contains the published frontend source for app.greenkidsa.com. Keep it separate from the older full-stack source. It contains no database credentials, server handlers, customer records or review-only role switcher.

## Build

1. Install dependencies with `npm ci` using Node 20 or later.
2. Build the static export with npm run build and check it with npm run typecheck.
3. Copy the included `vercel.json` into `out` alongside `index.html`. The release uses the static export with Vercel's framework setting overridden to null.

## Connection to the live service

The Vercel routing file forwards 23 existing API paths to www.greenkidsa.com. It disables caching on those paths. A local static file server alone cannot provide authentication. Testing these production routes with a signed-in account can change live records.

Keep the website files `app-photos.html`, `assets/app-photos.js` and its frame policy together. Only the approved app origin can request a transfer. The browser sends the selected image directly to the original, signed S3 destination. The sign-in context, account roles, driver checklist and request payloads follow the supplied application.

The public app excludes the original browser-side database driver. Rewards, rankings, the separate legacy report and messaging tools, and automated collection verification open the existing service. The Verify form is marked as a sample preview. Mapbox suggestions and the embedded driver map need a domain-approved public Mapbox token. Manual address entry and the Google Maps navigation link remain available.

See the repository README for measurement settings and release checks.
