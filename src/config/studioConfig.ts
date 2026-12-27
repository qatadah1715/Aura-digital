/**
 * Editable Studio Configuration for AURA DIGITAL.
 * Update email, WhatsApp number, social URLs, and starting prices here
 * to customize the website with your final studio details.
 */

export const STUDIO_CONFIG = {
  brandName: 'AURA DIGITAL',
  displayBrandName: 'Aura Digital',
  tagline: 'Make Your Brand Memorable.',
  email: 'qatadah1715@gmail.com',
  ownerEmail: 'qatadah1715@gmail.com',
  /**
   * Editable WhatsApp phone number in international format WITHOUT '+' or spaces
   * (for example: "447700900123"). Leave empty ('') until you add your real number.
   * Visitors can also enter/test a custom number inside the floating WhatsApp popover.
   */
  defaultWhatsappNumber: '',
  defaultWhatsappMessage:
    'Hello Aura Digital, I would like to discuss a branding project for my business.',
  /**
   * Replace '#' with your real studio social URLs when ready.
   */
  socialLinks: [
    { label: 'Instagram', handle: '@auradigital.studio (editable)', href: '#contact', isPlaceholder: true },
    { label: 'Behance', handle: 'behance.net/auradigital (editable)', href: '#portfolio', isPlaceholder: true },
    { label: 'Pinterest', handle: 'pinterest.com/auradigital (editable)', href: '#portfolio', isPlaceholder: true },
    { label: 'LinkedIn', handle: 'linkedin.com/company/auradigital (editable)', href: '#contact', isPlaceholder: true },
  ],
  responseExpectation: 'Typically responds within 1–2 business days.',
  locationNote: 'Remote creative studio working with founders worldwide.',
} as const;

export const SERVICE_OPTIONS = [
  'Logo Design',
  'Brand Identity Kit',
  'Social Media Design',
  'Marketing & Packaging Design',
  'Full Launch Suite',
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export const BUDGET_OPTIONS = [
  'Under $500',
  '$500 - $1,000',
  '$1,000 - $2,500',
  '$2,500 - $5,000',
  '$5,000+',
  'To Be Discussed',
] as const;

export type BudgetOption = (typeof BUDGET_OPTIONS)[number];

export interface ServiceItem {
  index: string;
  title: ServiceOption;
  summary: string;
  deliverables: string[];
  timeline: string;
  span: 'wide' | 'standard';
  accentSurface: 'white' | 'mist';
}

export const STUDIO_SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Logo Design',
    summary:
      'Distinctive primary wordmarks, monograms, and submarks built on balanced geometry so your brand reads effortlessly from favicon to storefront.',
    deliverables: [
      '2 initial creative directions',
      'Primary logo, secondary mark & favicon',
      'Monochrome, inverted & colour lockups',
      'Vector source files (SVG, PDF, PNG)',
    ],
    timeline: '5–7 business days',
    span: 'standard',
    accentSurface: 'white',
  },
  {
    index: '02',
    title: 'Brand Identity Kit',
    summary:
      'A cohesive visual language pairing typography, colour architecture, graphic motifs, and practical guidelines so every touchpoint feels unmistakable.',
    deliverables: [
      'Complete logo suite & clear-space rules',
      'Curated colour palette (HEX, RGB, CMYK)',
      'Typography pairing & hierarchy guide',
      'Stationery mockups & PDF brand book',
    ],
    timeline: '10–14 business days',
    span: 'wide',
    accentSurface: 'white',
  },
  {
    index: '03',
    title: 'Social Media Design',
    summary:
      'Editorial feed templates, launch carousels, and story frameworks crafted to turn casual profile visits into confident inquiries.',
    deliverables: [
      'Cohesive Instagram grid art direction',
      '9–15 editable post & carousel templates',
      'Highlight covers & story layout system',
      'Visual pacing & caption hierarchy guide',
    ],
    timeline: '7–10 business days',
    span: 'wide',
    accentSurface: 'mist',
  },
  {
    index: '04',
    title: 'Marketing & Packaging Design',
    summary:
      'Tactile print and retail collateral—from rigid boxes and shopping bags to café cups, menus, hangtags, and campaign posters—prepared cleanly for production.',
    deliverables: [
      'Product packaging or bag & tag dielines',
      'Printed menus, sleeves or promotional posters',
      'Photorealistic presentation mockups',
      'Print-ready CMYK artwork files',
    ],
    timeline: '10–21 business days',
    span: 'standard',
    accentSurface: 'white',
  },
];

export interface PricingPackage {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  priceNote: string;
  timeline: string;
  revisions: string;
  featured: boolean;
  serviceMap: ServiceOption;
  budgetMap: BudgetOption;
  features: string[];
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'essential-logo',
    name: 'Essential Logo',
    subtitle: 'For emerging founders launching with a sharp, timeless mark.',
    price: '$350',
    priceNote: 'Starting rate · Editable studio placeholder',
    timeline: '5–7 business days',
    revisions: '2 revision rounds',
    featured: false,
    serviceMap: 'Logo Design',
    budgetMap: 'Under $500',
    features: [
      'Creative discovery brief & direction board',
      '2 distinct logo concepts',
      'Primary logo, monogram & favicon',
      'Core 3-colour palette & font pairing note',
      'Final SVG, PDF & high-res PNG files',
    ],
  },
  {
    id: 'signature-identity',
    name: 'Signature Identity',
    subtitle: 'Our complete brand system built to position you above lookalikes.',
    price: '$850',
    priceNote: 'Starting rate · Editable studio placeholder',
    timeline: '10–14 business days',
    revisions: '3 revision rounds',
    featured: true,
    serviceMap: 'Brand Identity Kit',
    budgetMap: '$500 - $1,000',
    features: [
      'Everything in Essential Logo',
      'Full 5-colour palette with print & digital specs',
      'Typography system & layout hierarchy rules',
      '6 branded social media launch templates',
      'Packaging or stationery concept mockups',
      'Concise PDF Brand Guidelines Book',
    ],
  },
  {
    id: 'launch-partner',
    name: 'Launch Partner',
    subtitle: 'Full identity, packaging artwork, and social kit for retail-ready brands.',
    price: '$1,600',
    priceNote: 'Starting rate · Editable studio placeholder',
    timeline: '2–4 weeks',
    revisions: '4 revision rounds',
    featured: false,
    serviceMap: 'Full Launch Suite',
    budgetMap: '$1,000 - $2,500',
    features: [
      'Complete Brand Identity Kit & Guidelines Book',
      'Custom packaging design (up to 3 SKUs or pieces)',
      '12 editable social media & carousel templates',
      'Promotional posters, menus, or hangtag suite',
      'Print-ready CMYK files & vendor prepress check',
      'Priority studio communication throughout launch',
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does your AI-assisted design process work?',
    answer:
      'Every project begins with human strategy, brand positioning, and a focused creative brief. We use AI-assisted tools strictly to accelerate early visual exploration, moodboarding, and mockup staging—never to hand off raw, unedited generations. Every final logo, vector mark, typographic layout, colour system, and print-ready file is crafted and refined manually for lasting commercial quality.',
  },
  {
    question: 'Are the portfolio brands real clients or concept projects?',
    answer:
      'Luna Beauty, Noor Modest, and Bloom Café are fictional self-initiated concept projects created by Aura Digital to demonstrate the depth, coherence, and craftsmanship of our branding, packaging, and marketing systems. As a newly launching studio, we believe in complete transparency and never invent fake testimonials or client metrics.',
  },
  {
    question: 'How long does a typical project take from start to finish?',
    answer:
      'Essential Logo projects typically complete in 5 to 7 business days. Signature Identity Kits take 10 to 14 business days. Launch Partner scopes involving multi-SKU packaging, menus, posters, and full social systems typically span 2 to 4 weeks, depending on prompt feedback cycles.',
  },
  {
    question: 'How many revision rounds are included?',
    answer:
      'Essential Logo includes 2 structured revision rounds, Signature Identity includes 3 rounds, and Launch Partner includes 4 rounds. Revisions are focused on refining typography, proportion, palette balance, layout rhythm, and packaging details once a creative direction is selected. Additional rounds can be added transparently if scope expands.',
  },
  {
    question: 'How do pricing, deposits, and payments work?',
    answer:
      'Displayed rates are transparent starting investments and can be tailored to your deliverable list. After reviewing your inquiry, we send a written proposal detailing exact scope, timeline, and final fee. Standard studio terms are 50% upfront to reserve your production slot and 50% upon final approval prior to final file transfer.',
  },
  {
    question: 'What final file formats will I receive?',
    answer:
      'You receive cleanly organized folders covering both digital and print use: scalable vector masters (SVG and PDF), transparent PNGs in light/dark/colour lockups, editable social templates, and print-ready CMYK artwork for packaging, bags, tags, cups, or posters.',
  },
  {
    question: 'Do you work with international clients remotely?',
    answer:
      'Yes. Aura Digital operates as a remote creative studio collaborating across time zones via structured email updates, interactive presentation decks, and WhatsApp check-ins when preferred.',
  },
];

export interface TestimonialSlot {
  id: string;
  label: string;
  quotePlaceholder: string;
  authorPlaceholder: string;
  projectPlaceholder: string;
}

/**
 * Editable placeholders for future real client reviews.
 * Replace these slots only after completing real client projects.
 */
export const TESTIMONIAL_PLACEHOLDERS: TestimonialSlot[] = [
  {
    id: 'slot-01',
    label: 'Founding Client 01',
    quotePlaceholder:
      'Reserved for your first real client reflection once their brand identity or packaging project launches.',
    authorPlaceholder: 'Client Name · Founder Role',
    projectPlaceholder: 'Editable slot · Brand Identity Kit',
  },
  {
    id: 'slot-02',
    label: 'Founding Client 02',
    quotePlaceholder:
      'Add verified feedback describing how the new logo, social system, or print collateral supported their launch.',
    authorPlaceholder: 'Client Name · Business Name',
    projectPlaceholder: 'Editable slot · Logo & Social Design',
  },
];

