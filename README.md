# Madhu Electronics & Home Needs

Website for the electronics and home appliances showroom in Mydukur, Andhra Pradesh. Built with Next.js, TypeScript and Tailwind CSS. There is no database and no admin login: everything the shop changes is in the `content` folder.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

Needs Node.js 22 or newer. Works on Vercel or any host that runs Next.js.

## Before launch

```bash
npm run content:check
```

This checks every content file and lists what the shop still has to supply. The yellow "Preview website" bar disappears once the WhatsApp number is set and no sample products remain.

| Set in `content/business.json` | Example format |
| --- | --- |
| `whatsappNumber`, `phoneNumber` | Digits only, country code first: `91` then the 10-digit number |
| `address.street`, `address.postalCode` | Text |
| `hours` | `[{ "days": ["Monday", "Tuesday"], "opens": "09:30", "closes": "21:00" }]` |
| `map.query` | The shop's name exactly as on Google Maps, plus the town. Or fill in `latitude` and `longitude` |
| `siteUrl` | `https://your-domain.com` |
| `serviceAreas` | Nearby places the shop confirms it serves |
| `strengths` | Set `confirmed` to `true` only for services the shop offers. |

## Update the catalogue

Edit `content/products.json`, or use these commands. They check the result before saving.

```bash
npm run catalogue -- list
npm run catalogue -- add --name "43-inch 4K TV" --brand "Brand" --model "ABC123" --category televisions --image ~/tv-front.jpg --image ~/tv-side.jpg
npm run catalogue -- price <product-slug> 24990 --mrp 32990
npm run catalogue -- price <product-slug> hide
npm run catalogue -- stock <product-slug> in-stock
npm run catalogue -- images <product-slug> ~/new-photo.jpg
npm run catalogue -- remove <product-slug>
```

Photos are resized to 1200 x 1200 and converted to WebP. Changes go live when the site is rebuilt; hosts connected to GitHub do this on every push.

- **Prices** appear only when `price.verified` is `true`. Price filters and price sorting switch on with the first verified price.
- **Samples** (`isSample: true`) are labelled, cannot carry a price, and are kept out of search engines.
- **Homepage** products are those with `featured: true`, ordered by `popularity` (0 to 100).

## Categories, offers and reviews

- `content/categories.json`: add or edit categories. Menus, filters and pages follow automatically.
- `content/promotions.json`: an offer is advertised only when `confirmed` is `true`, between its two dates (India time, updated hourly). Until then it appears as a question customers can ask.
- `content/testimonials.json`: `{ "name": "", "place": "", "quote": "", "purchase": "", "isSample": false, "permission": true }`. Entries with `isSample: true` are labelled "Sample review". Add only genuine reviews, with the customer's permission.

A build stops with a plain explanation if a content file has a mistake, so a typo cannot break the live site.

## For developers

```bash
npm test
npm run typecheck
npm run lint
npm run content:schemas   # after changing src/lib/schema.ts
```

Product images are original 3D renders of generic appliances, not photos of real models. Their source is in `tools/renders` (`pip install bpy==4.5.18` on Python 3.11, then `render.py`, then `export.mjs`).
