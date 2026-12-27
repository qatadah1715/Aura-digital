export type ConceptBrandId = 'luna-beauty' | 'noor-modest' | 'bloom-cafe';

export type PortfolioFilter = 'All' | 'Beauty & Skincare' | 'Fashion' | 'Food & Beverage';

export interface PaletteSwatch {
  name: string;
  hex: string;
  role: string;
  textDark: boolean;
}

export interface ConceptBrandCaseStudy {
  id: ConceptBrandId;
  name: string;
  industry: Exclude<PortfolioFilter, 'All'>;
  year: string;
  tagline: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  heroImage: string;
  heroAlt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  typography: {
    displayFont: string;
    bodyFont: string;
    displayStyle: string;
    bodyStyle: string;
  };
  palette: PaletteSwatch[];
  packagingSpecs: {
    label: string;
    detail: string;
  }[];
  marketingHighlights: {
    title: string;
    caption: string;
    metricLabel: string;
  }[];
  themeSurface: string;
  themeInk: string;
  themeAccent: string;
}

export const CONCEPT_BRANDS: ConceptBrandCaseStudy[] = [
  {
    id: 'luna-beauty',
    name: 'LUNA BEAUTY',
    industry: 'Beauty & Skincare',
    year: '2026 Concept',
    tagline: 'Calm Botanical Rituals',
    summary:
      'A serene modern skincare identity pairing frosted pearl glass, sculpted soft-lavender jars, delicate lunar geometry, and editorial Instagram storytelling.',
    challenge:
      'Clean skincare shelves often feel either overly clinical or visually noisy. This concept explores how to signal clinical trustworthiness while feeling tactile, calm, and gift-worthy.',
    solution:
      'We crafted a slender crescent-and-serif monogram paired with frosted glass, pale travertine photography, generous negative space, and a disciplined lavender-to-plum tonal system across packaging and social.',
    deliverables: [
      'Primary wordmark & crescent monogram',
      '5-colour botanical tonal palette',
      'Serum dropper & cream jar packaging concept',
      'Editorial Instagram feed & launch post system',
    ],
    heroImage: '/src/assets/images/luna_packaging_hero_1798381673305.jpg',
    heroAlt:
      'LUNA BEAUTY concept packaging showing a frosted glass serum dropper bottle and matte soft-lavender cream jar on travertine stone beside white botanical stems',
    secondaryImage: '/src/assets/images/luna_instagram_flatlay_1798381672724.jpg',
    secondaryAlt:
      'LUNA BEAUTY Instagram flatlay showcasing a silky pearl cream texture smear beside a lavender-tinted glass skincare bottle on acrylic glass',
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      displayStyle: 'Wide-tracked light serif for wordmarks and ritual titles',
      bodyStyle: 'Clean neutral sans for ingredient notes and INCI lists',
    },
    palette: [
      { name: 'Lunar Mist', hex: '#E9E0F5', role: 'Primary Jar & Surface', textDark: true },
      { name: 'Pearl Frost', hex: '#FAF8FC', role: 'Canvas & Bottle', textDark: true },
      { name: 'Dusk Violet', hex: '#8E73AD', role: 'Secondary Accent', textDark: false },
      { name: 'Midnight Plum', hex: '#2B193D', role: 'Logo & Editorial Type', textDark: false },
      { name: 'Travertine', hex: '#DFD6CB', role: 'Photography Neutral', textDark: true },
    ],
    packagingSpecs: [
      {
        label: 'Serum Vessel',
        detail: '30ml frosted opal glass dropper with matte soft-white anodized collar.',
      },
      {
        label: 'Barrier Cream Jar',
        detail: '50ml custom matte lavender stoneware-finish jar with sculpted contour grip.',
      },
      {
        label: 'Outer Carton',
        detail: 'Uncoated 350gsm FSC cotton board with blind-debossed crescent seal.',
      },
    ],
    marketingHighlights: [
      {
        title: 'Texture Spotlight Post',
        caption: 'Evening Ritual — Weightless hydration designed to calm sensitive barriers overnight.',
        metricLabel: 'Feed Post · 1:1',
      },
      {
        title: 'Ingredient Transparency Card',
        caption: 'Formulated with oat lipids, niacinamide, and soothing chamomile hydrosol.',
        metricLabel: 'Carousel Slide · 4:5',
      },
      {
        title: 'Launch Teaser Story',
        caption: 'First small batch opens soon. Calm skin starts with simpler evenings.',
        metricLabel: 'Story Frame · 9:16',
      },
    ],
    themeSurface: '#F3EDF9',
    themeInk: '#2B193D',
    themeAccent: '#7C5FA3',
  },
  {
    id: 'noor-modest',
    name: 'NOOR MODEST',
    industry: 'Fashion',
    year: '2026 Concept',
    tagline: 'Grace in Every Fold',
    summary:
      'An understated luxury modest fashion house defined by architectural arch geometry, structured ivory retail bags, deep-plum grosgrain ribbons, and embossed cotton hangtags.',
    challenge:
      'Modest fashion deserves visual restraint and couture sensibility equal to established Parisian ateliers—avoiding ornate clichés in favor of proportion, fabric texture, and quiet authority.',
    solution:
      'We built an architectural arched monogram inspired by serene gallery doorways, pairing matte ivory paper stock, deep plum woven ribbon handles, and soft lavender-grey editorial lookbooks.',
    deliverables: [
      'Arch emblem & refined serif wordmark',
      '5-colour atelier fabric & print palette',
      'Rigid boutique shopping bag & woven ribbon concept',
      'Embossed cotton clothing tag & social media lookbook',
    ],
    heroImage: '/src/assets/images/noor_bag_tag_hero_1798381675106.jpg',
    heroAlt:
      'NOOR MODEST concept packaging featuring a matte ivory rigid boutique shopping bag with deep plum ribbon handles beside an uncoated cotton hangtag and champagne-lavender silk fabric',
    secondaryImage: '/src/assets/images/noor_editorial_fashion_1798381674475.jpg',
    secondaryAlt:
      'NOOR MODEST editorial lookbook photograph showing a flowing architectural silk abaya paired with a soft lavender-grey linen drape in diffused studio light',
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      displayStyle: 'Tall poised serif with crisp hairline elegance',
      bodyStyle: 'Airy small-measure sans for garment care and lookbook specs',
    },
    palette: [
      { name: 'Alabaster Silk', hex: '#F6F2EC', role: 'Shopping Bag & Canvas', textDark: true },
      { name: 'Chiffon Lilac', hex: '#CFC5D8', role: 'Editorial Drape Accent', textDark: true },
      { name: 'Slate Graphite', hex: '#5E6068', role: 'Seasonal Collection Tone', textDark: false },
      { name: 'Atelier Plum', hex: '#431C3E', role: 'Ribbon & Wordmark', textDark: false },
      { name: 'Warm Cord', hex: '#B9A68E', role: 'Tag Cord & Foil Detail', textDark: true },
    ],
    packagingSpecs: [
      {
        label: 'Boutique Bag',
        detail: '250gsm rigid matte ivory board with reinforced base and 25mm deep-plum grosgrain ribbon.',
      },
      {
        label: 'Garment Hangtag',
        detail: '540gsm textured cotton card, blind letterpress arch motif, pale metallic braided cord.',
      },
      {
        label: 'Tissue Wrap',
        detail: 'Translucent pale alabaster tissue finished with a monochrome plum sticker seal.',
      },
    ],
    marketingHighlights: [
      {
        title: 'Seasonal Lookbook Grid',
        caption: 'Autumn/Winter Study — Fluid silhouettes cut for quiet movement and comfort.',
        metricLabel: 'Lookbook Post · 3:4',
      },
      {
        title: 'Packaging Unboxing Feature',
        caption: 'Thoughtfully wrapped in reusable cotton ties and unbleached tissue.',
        metricLabel: 'Social Reel Cover',
      },
      {
        title: 'Atelier Detail Series',
        caption: 'French seams, breathable silk blends, and serene tonal layering.',
        metricLabel: 'Carousel Story',
      },
    ],
    themeSurface: '#F4F0F5',
    themeInk: '#31192E',
    themeAccent: '#431C3E',
  },
  {
    id: 'bloom-cafe',
    name: 'BLOOM CAFÉ',
    industry: 'Food & Beverage',
    year: '2026 Concept',
    tagline: 'Slow Mornings, Crafted Daily',
    summary:
      'A calm specialty coffee and floral café identity uniting a hand-drawn botanical sprig emblem, deep-plum takeaway sleeves, curated printed menus, and sunlit promotional posters.',
    challenge:
      'Neighborhood cafés compete heavily on street presence and takeaway cup shareability. This concept balances warmth and hospitality with an unmistakable signature purple accent.',
    solution:
      'We paired unbleached natural paper cups with a tactile embossed deep-plum kraft sleeve, crisp editorial menus that double as keepsake cards, and typographic street posters announcing seasonal pours.',
    deliverables: [
      'Botanical stem emblem & serif wordmark',
      '5-colour café interior & print palette',
      'Takeaway coffee cup & embossed sleeve design',
      'Printed café menu card & promotional poster series',
    ],
    heroImage: '/src/assets/images/bloom_coffee_cup_hero_1798381675767.jpg',
    heroAlt:
      'BLOOM CAFÉ concept branding showing a matte porcelain espresso cup, cream takeaway coffee cup wrapped with a deep plum embossed botanical sleeve, and iced oat latte beside fresh lilac blossoms',
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      displayStyle: 'Inviting editorial italic & upright serif for café menus',
      bodyStyle: 'Clear legible sans for drink descriptions and prices',
    },
    palette: [
      { name: 'Oat Cream', hex: '#F3ECE2', role: 'Cup Base & Menu Stock', textDark: true },
      { name: 'Lilac Petal', hex: '#E1D2F0', role: 'Poster & Seasonal Tint', textDark: true },
      { name: 'Plum Roast', hex: '#4E244F', role: 'Embossed Cup Sleeve', textDark: false },
      { name: 'Espresso Ink', hex: '#281C24', role: 'Menu Typography', textDark: false },
      { name: 'Bleached Oak', hex: '#CBB8A0', role: 'Wood & Interior Accent', textDark: true },
    ],
    packagingSpecs: [
      {
        label: 'Takeaway Cup',
        detail: '12oz unbleached double-wall compostable cream cup with matte recyclable lid.',
      },
      {
        label: 'Signature Sleeve',
        detail: 'Deep plum-purple dyed kraft collar with blind-embossed botanical stem emblem.',
      },
      {
        label: 'Tabletop Menu',
        detail: 'A5 heavy textured ivory cardstock with crisp two-column seasonal beverage layout.',
      },
    ],
    marketingHighlights: [
      {
        title: 'Lavender Honey Latte Poster',
        caption: 'Seasonal Pour — Espresso, house lavender reduction, and velvety oat milk.',
        metricLabel: 'In-Store Poster · A3',
      },
      {
        title: 'Weekend Pastry Pairing',
        caption: 'Fresh cardamom morning buns baked daily before 8:00 AM.',
        metricLabel: 'Window Print · A2',
      },
      {
        title: 'Takeaway Loyalty Card',
        caption: 'Botanical punch card embossed on recycled oat-tinted cotton paper.',
        metricLabel: 'Print Collateral',
      },
    ],
    themeSurface: '#F6F1EA',
    themeInk: '#2B1A26',
    themeAccent: '#4E244F',
  },
];
