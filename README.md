# GreenKidSA

The public website at [greenkidsa.com](https://greenkidsa.com/) and the [web app](https://app.greenkidsa.com/) are separate static deployments. This branch has independent history so the existing server can be maintained separately.

## Build and publish

* Publish the contents of `website/` as a static website with its own `vercel.json`. Keep the photo-transfer page and its security headers together.
* In `web-app/`, use Node 20 or later and run `npm ci`, `npm run build` and `npm run typecheck`. Copy `vercel.json` into `out/` and publish that directory as a static app. The routing file is required for authentication and all 23 existing API routes. See [web-app/README.md](web-app/README.md) for service dependencies.
* Run `node --test analytics.test.cjs` from the repository root. Keep the two analytics files in `website/assets/` identical to their counterparts in `web-app/public/assets/`.

## Google Analytics

Both public origins share the GreenKidSA GA4 web stream `G-EFEJDV5N13`. Keep automatic enhanced measurement off for this stream. The client sends manual page views and counts app navigation without counting a second view on hydration.

Google Analytics loads only after a visitor chooses **Allow analytics**. The website and app remember the same choice for 180 days. Visitors can use **Cookie settings** in either footer to change their choice. A decline stops measurement and removes this stream's analytics cookies. Preview hosts, localhost, embedded frames and the photo-transfer helper are excluded.

| Event | When it counts |
| --- | --- |
| `page_view` | A public page opens or the app changes to a different tracked page. Role dashboards share the label Workspace. |
| `open_web_app` | The app overview opens with a GreenKidSA website referrer. Direct or referrer-blocked arrivals are excluded. |
| `return_to_website` | A visitor clicks the corporate home link in the app. |
| `login`, `sign_up` | The app reports a successful sign-in or registration. |
| `collection_requested` | The collection service accepts a request. |
| `impact_calculator_used` | A visitor changes the calculator input or selects a weight. |
| `pricing_enquiry_click`, `contact_email_click`, `contact_phone_click` | A visitor selects an enquiry or contact link. These count clicks only. |

The allowlist supplies page titles and paths. The tag excludes URL queries, fragments, form values, account details, collection IDs, photos and location inputs. Ad storage, ad personalisation and Google signals are disabled. The legacy service at `www.greenkidsa.com` is managed separately.

## Release checks

Open the site in a clean browser. Check that declining keeps the Google tag unloaded on both origins. Use Cookie settings to opt in and open the app from the website. Visit About the App. Confirm three distinct page views and one app arrival in GA4 Realtime. Withdraw consent and check that the next visit sends no new measurement. Test signed-in operations with isolated fixtures to avoid changing real collections.
