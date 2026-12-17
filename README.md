# MAVINNYA website

A static site with no server and no monthly cost. Pages are generated from one data file.

## Where it's hosted

GitHub Pages: https://smeetkataria7-cmyk.github.io/mavinnya/

Every push to `main` rebuilds and redeploys the site automatically (see `.github/workflows/pages.yml`). Progress shows in the repo's **Actions** tab.

## Change something

- **Words, products, occasions, journal, FAQs:** edit `src/data.mjs`.
- **Look and feel:** edit `public/style.css`.
- **Add more photos of a piece:** save them in `public/img/` (full size) and `public/img/sm/` (about 640px wide), named `<id>-<anything>.webp`, for example `7-2.webp` or `7-on-body.webp`. They appear in the product gallery automatically, in name order. Each piece also has a `<id>-closeup.webp`, cut from its main photo; it always shows last, and you can delete it once real photos arrive.
- **Add a product:** put its photo in `public/img/` (full size) and `public/img/sm/` (about 640px wide), named by its id (for example `11.webp`), then add an entry to `products` in `src/data.mjs`.

Then preview it locally by rebuilding:

```
npm run build
```

Then run `npm run preview` and open http://localhost:5180. When it looks right, commit and push, and the live site updates within a minute or two.

## To confirm with Ritu before launch

These are set in `src/data.mjs`. Until they are filled in, the site still works:

- **WhatsApp number** (`site.whatsapp`). Without it, WhatsApp buttons open WhatsApp with the message ready, and the shopper picks the contact. With it, messages go straight to Ritu.
- **Instagram URL** (`site.instagram`). The Instagram link stays hidden until this is set.
- **Email** (`site.email`). Optional. It shows on the Help page when set.
- **Delivery time and exchange policy** (`site.delivery`, `site.exchange`). These currently say "Delivered in 3–5 days" and "7-day exchange", carried over from the old site's placeholders.
- **Product copy.** The descriptions and "Why it's in the edit" notes were written from the photos. Ritu should check them, especially materials, finishes and what each set includes.
- **Our Story page.** It describes Ritu's role in general terms. Add her own words, a portrait, and exhibition dates if she wants them.

## New-arrivals list

The "Join on WhatsApp" button opens WhatsApp with a message asking Ritu to add the shopper to her new-arrivals list. GitHub Pages has no server, so there is no email sign-up form.
