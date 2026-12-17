# MAVINNYA website

A static site with no server and no monthly cost. Pages are generated from one data file.

## Put it live on Netlify

1. Open the site in Netlify (unique-choux-9e96cc), then go to **Deploys**.
2. Drag the **`dist`** folder onto the "Drag and drop your site output folder here" box.
3. When the deploy finishes, the new site replaces the old one at the same address.

Old product links such as `/piece-7` redirect to the new product pages automatically.

## Change something

- **Words, products, occasions, journal, FAQs:** edit `src/data.mjs`.
- **Look and feel:** edit `public/style.css`.
- **Add a product:** put its photo in `public/img/` (full size) and `public/img/sm/` (about 640px wide), named by its id (for example `11.webp`), then add an entry to `products` in `src/data.mjs`.

Then rebuild:

```
npm run build
```

Preview locally with `npm run preview`, then open http://localhost:5180.

## To confirm with Ritu before launch

These are set in `src/data.mjs`. Until they are filled in, the site still works:

- **WhatsApp number** (`site.whatsapp`). Without it, WhatsApp buttons open WhatsApp with the message ready, and the shopper picks the contact. With it, messages go straight to Ritu.
- **Instagram URL** (`site.instagram`). The Instagram link stays hidden until this is set.
- **Email** (`site.email`). Optional. It shows on the Help page when set.
- **Delivery time and exchange policy** (`site.delivery`, `site.exchange`). These currently say "Delivered in 3–5 days" and "7-day exchange", carried over from the old site's placeholders.
- **Product copy.** The descriptions and "Why it's in the edit" notes were written from the photos. Ritu should check them, especially materials, finishes and what each set includes.
- **Our Story page.** It describes Ritu's role in general terms. Add her own words, a portrait, and exhibition dates if she wants them.

## Newsletter sign-ups

The "Join the list" form uses Netlify Forms. Once deployed, sign-ups appear in Netlify under **Forms > newsletter**. You may need to turn on form detection in Netlify's Forms settings. Locally, the form shows an error because there is no Netlify server.
