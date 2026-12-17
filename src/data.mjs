// Everything the site says lives in this file. Edit here, then run `npm run build`.

export const site = {
  name: 'MAVINNYA',
  url: 'https://smeetkataria7-cmyk.github.io/mavinnya',
  tagline: 'Statement jewellery, handpicked by Ritu',
  // Ritu's WhatsApp number in international format, digits only (e.g. '919812345678').
  // Left empty, WhatsApp buttons still open WhatsApp with the message filled in,
  // and the shopper picks who to send it to.
  whatsapp: '',
  // Full Instagram profile URL. Left empty, Instagram links are hidden.
  instagram: '',
  email: '',
  // Shown on the site until Ritu confirms them. See README.md.
  delivery: 'Delivered in 3–5 days',
  exchange: '7-day exchange',
};

// Photos live in public/img (full size) and public/img/sm (grid size).
export const products = [
  {
    id: 7, slug: 'turquoise-fan-set', name: 'Turquoise Fan Set',
    type: ['Necklaces', 'Curated sets'], occasion: ['Wedding guest', 'Evening'],
    tier: 'Statement', range: 'Above ₹35k', finish: 'Gold-tone', material: 'Stone',
    includes: 'Necklace, earrings',
    blurb: 'Turquoise, ruby-red and emerald stones fanned across a deep neckline, with drop earrings to match.',
    why: 'The piece people ask about first. Wear it with a plain, solid colour and let the stones do the talking.',
  },
  {
    id: 2, slug: 'ruby-wheat-set', name: 'Ruby Wheat Set',
    type: ['Necklaces', 'Curated sets'], occasion: ['Festive', 'Wedding guest'],
    tier: 'Signature', range: '₹25k–35k', finish: 'Antique', material: 'Polki',
    includes: 'Necklace, earrings',
    blurb: 'A collar of ruby-red stones set in a gold wheat-leaf pattern, with fine leaf drops falling from the base.',
    why: 'A classic bridal-red set that sits close to the neck, so it works with high and low necklines alike.',
  },
  {
    id: 3, slug: 'scallop-bloom-set', name: 'Scallop Bloom Set',
    type: ['Necklaces', 'Curated sets'], occasion: ['Evening', 'Wedding guest'],
    tier: 'Statement', range: 'Above ₹35k', finish: 'Gold-tone', material: 'Kundan',
    includes: 'Necklace, earrings',
    blurb: 'Three scalloped rows of white stones with small starburst flowers, finished in bright gold-tone.',
    why: 'All sparkle, no colour, so it goes with anything in your wardrobe. Lovely with a black or ivory outfit.',
  },
  {
    id: 5, slug: 'jewel-garden-set', name: 'Jewel Garden Set',
    type: ['Necklaces', 'Curated sets'], occasion: ['Festive', 'Gifting'],
    tier: 'Signature', range: '₹25k–35k', finish: 'Antique', material: 'Kundan',
    includes: 'Necklace, earrings',
    blurb: 'Large emerald, pink, citrine and mint stones framed in antique gold, with a pendant centrepiece and long matching earrings.',
    why: 'A full bouquet of colour. One piece that carries a festive look on its own.',
  },
  {
    id: 8, slug: 'emerald-scallop-kada', name: 'Emerald Scallop Kada',
    type: ['Kadas & bangles'], occasion: ['Festive', 'Wedding guest'],
    tier: 'Signature', range: '₹25k–35k', finish: 'Gold-tone', material: 'Polki',
    includes: 'One kada',
    blurb: 'A wide kada with scalloped edges, emerald-green panels and uncut-stone settings in an antique gold finish.',
    why: 'Wear it alone on one wrist. It is bold enough to stand in for a whole stack of bangles.',
  },
  {
    id: 9, slug: 'candy-stone-set', name: 'Candy Stone Set',
    type: ['Necklaces', 'Curated sets'], occasion: ['Festive', 'Gifting'],
    tier: 'Signature', range: '₹25k–35k', finish: 'Gold-tone', material: 'Stone',
    includes: 'Necklace, earrings',
    blurb: 'A collar of bright coral, mint, sapphire and pearl-white stones set in gold, with matching earrings.',
    why: 'Playful colour for mehendi and daytime functions, and an easy gift to get right.',
  },
  {
    id: 6, slug: 'sapphire-chandbalis', name: 'Sapphire Chandbalis',
    type: ['Earrings'], occasion: ['Festive', 'Wedding guest'],
    tier: 'Entry', range: 'Under ₹25k', finish: 'Silver-tone', material: 'Stone',
    includes: 'Pair of earrings',
    blurb: 'Crescent chandbalis outlined in deep sapphire-blue stones around a field of sparkling white stones.',
    why: 'Statement earrings that let you skip the necklace. Beautiful with blue, white or silver.',
  },
  {
    id: 10, slug: 'amethyst-leaf-drops', name: 'Amethyst Leaf Drops',
    type: ['Earrings'], occasion: ['Evening', 'Workwear', 'Everyday'],
    tier: 'Entry', range: 'Under ₹25k', finish: 'Silver-tone', material: 'Stone',
    includes: 'Pair of earrings',
    blurb: 'Pink and green stones leading down to a large carved amethyst-purple drop.',
    why: 'A little colour for everyday wear. Light enough for a full day, bright enough for dinner after.',
  },
  {
    id: 4, slug: 'deco-emerald-drops', name: 'Deco Emerald Drops',
    type: ['Earrings'], occasion: ['Evening', 'Workwear', 'Everyday'],
    tier: 'Entry', range: 'Under ₹25k', finish: 'Gold-tone', material: 'Stone',
    includes: 'Pair of earrings',
    blurb: 'Black oval drops with a lace-like pattern of white stones around an emerald-green centre.',
    why: 'An art-deco shape that suits western wear as easily as a saree.',
  },
];

export const badges = { 10: 'New', 3: "Ritu's pick", 8: 'Festive', 4: 'Everyday', 7: 'Statement' };

export const edit = [
  { title: "This month's picks", note: 'Three pieces Ritu keeps coming back to this season.', ids: [6, 3, 5] },
  { title: 'Hero pieces', note: 'The ones that make the outfit.', ids: [8, 2, 7] },
  { title: 'New arrivals', note: 'Just in, and already favourites.', ids: [10, 9, 4] },
];

export const categories = [
  { name: 'Necklaces & sets', type: 'Necklaces', img: 7 },
  { name: 'Earrings', type: 'Earrings', img: 6 },
  { name: 'Kadas & bangles', type: 'Kadas & bangles', img: 8 },
];

export const occasions = [
  { name: 'Festive', img: 2, line: 'Diwali, Navratri and every family puja' },
  { name: 'Wedding guest', img: 7, line: 'Sangeet to reception' },
  { name: 'Evening', img: 3, line: 'Dinners, parties, nights out' },
  { name: 'Gifting', img: 9, line: 'For the women who have everything' },
  { name: 'Workwear', img: 4, line: 'Polished, never loud' },
  { name: 'Everyday', img: 10, line: 'Colour for ordinary days' },
];

export const journal = [
  {
    slug: 'wedding-guest', title: 'What to wear to a wedding', kicker: 'Styling guide', img: 7,
    intro: 'Three functions, three moods. How to plan your jewellery so you never repeat a look.',
    body: [
      ['Mehendi and haldi', 'Daytime, outdoors, often messy. Go for colour and lightness: bright drops or a candy-coloured set. Leave heavy polki at home.'],
      ['Sangeet', 'This is the night to have fun. Statement earrings that move when you dance, or one bold necklace with a simple outfit.'],
      ['The wedding and reception', 'Bring out the hero piece. A full set with a deep neckline, or a collar that sits close if your blouse is high. Match the metal tone to the embroidery on your outfit.'],
    ],
    pieces: [7, 9, 6],
  },
  {
    slug: 'kada-three-ways', title: 'One kada, three moods', kicker: 'Style it three ways', img: 8,
    intro: 'A single statement kada is one of the most flexible pieces you can own.',
    body: [
      ['With a saree', 'Wear it alone on the wrist opposite your watch or bangles, so it reads as a piece on its own.'],
      ['With a kurta', 'Push the sleeves to three-quarter length and let the kada sit just below. Skip the necklace and keep the earrings small.'],
      ['With western wear', 'A plain black dress or a crisp white shirt makes an antique kada look modern. One piece, nothing else.'],
    ],
    pieces: [8, 4, 10],
  },
  {
    slug: 'gifting', title: 'A gifting guide', kicker: 'Gifting', img: 9,
    intro: 'Choosing jewellery for someone else feels risky. It doesn’t have to be.',
    body: [
      ['Start with earrings', 'They don’t depend on size or neckline, and nearly everyone wears them. Drops are the safest bet.'],
      ['Look at what she wears', 'Mostly gold-tone or silver-tone? Bright colours or neutrals? Match that and you are most of the way there.'],
      ['When in doubt, ask Ritu', 'Send a photo of what she likes to wear and a budget. Ritu will suggest two or three pieces.'],
    ],
    pieces: [9, 10, 6],
  },
  {
    slug: 'care', title: 'How to care for your jewellery', kicker: 'Care', img: 5,
    intro: 'A few simple habits keep stones bright and finishes looking new for years.',
    body: [
      ['Last on, first off', 'Put jewellery on after perfume, hairspray and make-up, and take it off before you change.'],
      ['Keep it dry', 'Avoid water, sweat and lotions. After wearing, wipe each piece gently with a soft, dry cloth.'],
      ['Store pieces apart', 'Keep each piece in its own soft pouch or box so stones don’t scratch each other, away from damp and direct sunlight.'],
    ],
    pieces: [5, 2, 3],
  },
];

export const faqs = [
  ['How do I order?', 'Add the pieces you like to your bag and tap “Send order on WhatsApp”. Ritu replies with the price, delivery details and how to pay.'],
  ['Why does it say “price on request”?', 'Every piece is chosen one at a time, so Ritu confirms the price and availability with you directly before you pay.'],
  ['How do I choose a piece?', 'Start with the occasion, or with what you plan to wear. If you are unsure, message Ritu a photo of your outfit and she will suggest what goes with it.'],
  ['Can I see more photos before buying?', 'Yes. Ask Ritu on WhatsApp for more angles of any piece.'],
  ['Do you deliver across India?', 'Ritu confirms delivery for your pin code when you order on WhatsApp.'],
];
