# Cozy Tin

Static website with hash-based product pages and the existing Google Forms order submission. Vercel serves the site and the review API from `api/reviews.js`.

## Flavors and ordering

The product catalog in `catalog.js` controls the ordering dropdown and the Double Chocolate page. The entry marked `weekly` fills the featured special on the home page. It is currently the Brown Butter M&M Tin ($38, holiday special, December 16–27, 2026), whose card and page are in `index.html` (`hasPage: true`). Its Google Form choice must be exactly `Brown Butter M&M Tin ($38.00) ` (with the trailing space).

Google Forms choices must match exactly, including punctuation and trailing spaces. Double Chocolate is $30 and has no dedicated Google Form choice yet: its requests use the existing “Multiple quantity” option, with the requested flavor and $30 price included in the comments. Add a dedicated choice in Google Forms and update `formValue` when available. Existing order submission uses a hidden iframe; the browser cannot verify Google's response, and the owner confirms orders by text.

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
