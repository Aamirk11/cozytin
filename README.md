# Cozy Tin

Static website with hash-based product pages and the existing Google Forms order submission. Vercel serves the site and the review API from `api/reviews.js`.

## Flavors and ordering

`catalog.js` builds the holiday special, menu cards, product pages, navigation and order form from one list. To add, remove or reprice a tin, edit that list only.

- `formValue` must match the Google Form choice exactly, including punctuation and trailing spaces, or Google rejects the order without telling the site.
- A tin with `until` is the featured special. It comes off the site after that date, and the original banner shows instead.
- Orders with more than one tin use the form's "Multiple quantity" choice. The comments hold the full order, total, text-list opt-in and traffic source. Double Chocolate has no form choice yet, so it always uses this.

## Reviews setup

Create an Upstash Redis database and set these server-only environment variables in Vercel for the target deployment:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `REVIEW_ADMIN_TOKEN`: only needed for the legacy approval page, not normal review submissions.

The Vercel Upstash integration can supply `KV_REST_API_URL` and `KV_REST_API_TOKEN` instead; the API accepts both naming conventions. Keep automatic paid upgrades disabled on the free database.

Redeploy after setting the variables. Without Redis configuration the review API returns an honest unavailable message. No reviews or owner tokens are stored in browser storage or source code.

Reviews publish automatically on submission and appear immediately without owner approval or a key. Customer submissions are validated and limited to five per IP per hour. The legacy `/reviews-admin.html` page can still approve or reject any older pending submissions; it is not needed for new reviews. Owner tokens stay in memory for the open page.

## Local preview

Run `python3 -m http.server 8000` for the static pages. For API functionality, use `vercel dev` with the environment variables configured. Review storage is persistent in Redis, shared across deployments using the same database. Use a separate database for previews if desired.
