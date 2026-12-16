# Cozy Tin, simplified site

Plain HTML, CSS and JS, no build step. The current main site stays on the `main` branch at cozytin.vercel.app.

- `app.js`: menu, prices, cart and order submission. `formValue` must match the Google Form choice exactly, including trailing spaces. Orders with more than one tin use the form's "Multiple quantity" choice, with the full order, total, text opt-in and traffic source in the comments.
- A tin with `until` disappears by itself after that date, and the hero falls back to a "Pick a tin" button.
- Links like `/#biscoff` open that tin. Add `?utm_source=ig-story` to see the source in the order.
- `noindex` is on while this is a trial. Remove it from `index.html` before making this the main site.

## Design brief (for any designer or AI picking this up)

Customers come from Instagram on their phones. They should see the cookies, pick a tin and order within a minute.

- Build from real things: the royal blue tin (#1c3f94), the red gingham napkin (#c01f2b), eating from the tin with a fork.
- Use the real phone photos uncovered. No text, glow, filters or generated food on the cookies.
- Type: Archivo, heavy and narrow for headlines. Nanum Pen Script only for Hamnah's own words.
- Copy: short, specific, a little funny. Use real customer quotes word for word. No emojis.
- Avoid: gradients, glow, dark luxury look, italic serifs, cream backgrounds, pill buttons, rounded cards, icon rows, 1-2-3 step cards, fake snow or sparkles.
- Keep: the order fields, allergen notes and the unticked text opt-in box.
