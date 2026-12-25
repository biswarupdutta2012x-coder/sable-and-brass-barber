/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SABLE & BRASS — EDITABLE BUSINESS CONTENT
 * ─────────────────────────────────────────────────────────────────────────────
 *  Everything a shop owner needs to change lives in this one file:
 *  business details, WhatsApp number, hours, services, prices, gallery and
 *  sample reviews.
 *
 *  The site starts in "demo" mode (isDemo: true) so placeholder prices,
 *  sample reviews and placeholder contact details are clearly labelled.
 *  Once real details are in place, set isDemo to false.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type DayHours = { open: string; close: string };

/** 0 = Sunday, 1 = Monday … 6 = Saturday. Use null for a closed day. */
export type WeekSchedule = Record<number, DayHours | null>;

export type Service = {
  id: string;
  name: string;
  description: string;
  /** Sample price in whole INR. */
  price: number;
  durationMinutes: number;
  featured?: boolean;
  inclusions?: string[];
};

export type GalleryCategory = 'Haircuts' | 'Fades' | 'Beard' | 'Craft' | 'Atelier' | 'Equipment';

export type GalleryItem = {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  alt: string;
  /** Small image (640px wide) for cards. */
  small: string;
  /** Large image for the lightbox. */
  large: string;
  largeWidth: number;
  /** Editorial tile shape on desktop. */
  size: 'tall' | 'wide' | 'normal';
  /** CSS object-position, used to keep the subject in frame. */
  position?: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  service: string;
  rating: number;
  /** Sample content is labelled as demo content across the site. */
  isSample: boolean;
};

export const business = {
  name: 'Sable & Brass',
  fullName: 'Sable & Brass Barber Atelier',
  descriptor: 'Barber Atelier',
  city: 'Mumbai',
  region: 'Maharashtra',
  country: 'India',

  /**
   * Shows "sample", "demo" and placeholder notes on prices, reviews, contact
   * details and the gallery. Set to false after replacing all placeholder content.
   */
  isDemo: true,

  /**
   * WhatsApp business number in international format, digits only.
   * Example for India: 919876543210 (91 + 10-digit mobile number).
   * This is a placeholder number and must be replaced before launch.
   */
  whatsappNumber: '919000000000',
  phoneDisplay: '+91 90000 00000',
  phoneHref: 'tel:+919000000000',

  address: {
    line1: 'Add your shop address',
    line2: 'Mumbai, Maharashtra',
  },

  /** Text shown on the website. Keep this in sync with `schedule` below. */
  hoursDisplay: [
    { days: 'Monday — Saturday', time: '10:00 AM — 9:00 PM' },
    { days: 'Sunday', time: '11:00 AM — 7:00 PM' },
  ],
  hoursNote: 'Walk-ins are welcome when a chair is free. Booking is recommended.',

  /** Used to generate bookable request slots. Keep in sync with `hoursDisplay`. */
  schedule: {
    0: { open: '11:00', close: '19:00' },
    1: { open: '10:00', close: '21:00' },
    2: { open: '10:00', close: '21:00' },
    3: { open: '10:00', close: '21:00' },
    4: { open: '10:00', close: '21:00' },
    5: { open: '10:00', close: '21:00' },
    6: { open: '10:00', close: '21:00' },
  } as WeekSchedule,

  map: {
    /** City-level placeholder. Replace with your exact shop address or Google Maps place. */
    query: 'Mumbai, Maharashtra, India',
    embedUrl:
      'https://www.google.com/maps?q=Mumbai%2C%20Maharashtra%2C%20India&z=12&hl=en&output=embed',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Mumbai%2C+Maharashtra%2C+India&hl=en',
  },

  founder: {
    name: '[Founder name]',
    role: 'Founder & Master Barber',
    credential: '[Qualification / certification]',
    experience: '[XX] years of experience',
  },
} as const;

export const bookingRules = {
  /** Same-day requests need this much notice, in minutes. */
  leadTimeMinutes: 60,
  /** How many days ahead customers can request a slot. */
  windowDays: 60,
  /** Request slots start every 45 minutes from opening time. */
  slotStepMinutes: 45,
  currencySymbol: '₹',
} as const;

export const services: Service[] = [
  {
    id: 'classic-haircut',
    name: 'Classic Haircut',
    description:
      'A tailored scissor cut, shaped to your head, hair texture and everyday routine. Finished with a clean neckline and a light style.',
    price: 600,
    durationMinutes: 45,
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade',
    description:
      'A seamless fade from skin to length, blended with clipper precision and finished with a sharp line-up.',
    price: 800,
    durationMinutes: 45,
  },
  {
    id: 'beard-trimming',
    name: 'Beard Trimming',
    description:
      'Shape, balance and definition for your beard, with clean cheek and neck lines and a nourishing finish.',
    price: 400,
    durationMinutes: 30,
  },
  {
    id: 'haircut-beard-combo',
    name: 'Haircut + Beard Combo',
    description:
      'The complete reset: a tailored haircut paired with a sculpted beard and a hot towel finish.',
    price: 1100,
    durationMinutes: 75,
  },
  {
    id: 'hair-styling',
    name: 'Hair Styling',
    description:
      'A professional wash-and-style for meetings, events or a fresh start. Product and finish matched to your look.',
    price: 450,
    durationMinutes: 30,
  },
  {
    id: 'hair-wash',
    name: 'Hair Wash',
    description:
      'A deep-clean wash with a gentle scalp massage and a light conditioning treatment.',
    price: 300,
    durationMinutes: 20,
  },
  {
    id: 'premium-grooming',
    name: 'Premium Grooming Package',
    description:
      'Our most complete chair experience: haircut, beard sculpting, hair wash, styling and a hot towel finish. Unhurried, precise and entirely yours.',
    price: 2400,
    durationMinutes: 120,
    featured: true,
    inclusions: [
      'One-to-one consultation',
      'Signature haircut & skin fade',
      'Beard sculpting & hot towel',
      'Hair wash & scalp massage',
      'Styling & finishing product',
    ],
  },
];

export const galleryItems: GalleryItem[] = [
  {
    id: 'quiff',
    title: 'The Signature Quiff',
    caption: 'Volume, texture and a clean finish.',
    category: 'Haircuts',
    alt: 'A well-groomed man with a styled quiff and neatly shaped beard against a black background.',
    small: '/images/gallery-quiff-640.webp',
    large: '/images/gallery-quiff.webp',
    largeWidth: 1200,
    size: 'tall',
    position: '50% 28%',
  },
  {
    id: 'sidepart',
    title: 'The Side-Part',
    caption: 'A timeless shape, sharpened for today.',
    category: 'Haircuts',
    alt: 'A barber finishing a classic side-part haircut with a precise fade on the side.',
    small: '/images/gallery-sidepart-640.webp',
    large: '/images/gallery-sidepart.webp',
    largeWidth: 1200,
    size: 'normal',
    position: '50% 40%',
  },
  {
    id: 'skinfade',
    title: 'Skin Fade, Up Close',
    caption: 'Blended to the skin. Defined at the edge.',
    category: 'Fades',
    alt: 'Close-up of a barber using clippers to blend a skin fade at the temple.',
    small: '/images/gallery-skinfade-640.webp',
    large: '/images/gallery-skinfade.webp',
    largeWidth: 1400,
    size: 'tall',
    position: '55% 45%',
  },
  {
    id: 'blend',
    title: 'Precision in the Blend',
    caption: 'Scissors, comb and a steady hand.',
    category: 'Fades',
    alt: 'Close-up of a barber cutting hair with scissors and a comb over a fade.',
    small: '/images/gallery-blend-640.webp',
    large: '/images/gallery-blend.webp',
    largeWidth: 1200,
    size: 'normal',
    position: '50% 55%',
  },
  {
    id: 'beard',
    title: 'The Beard Line-Up',
    caption: 'Clean lines change everything.',
    category: 'Beard',
    alt: 'A barber using a straight razor to shape a client’s beard line along the cheek.',
    small: '/images/gallery-beard-640.webp',
    large: '/images/gallery-beard.webp',
    largeWidth: 1200,
    size: 'normal',
    position: '50% 45%',
  },
  {
    id: 'craft',
    title: 'The Barber’s Hand',
    caption: 'Old-school detail, done with care.',
    category: 'Craft',
    alt: 'A barber trimming a seated client’s beard with scissors in a dark barbershop.',
    small: '/images/gallery-craft-640.webp',
    large: '/images/gallery-craft.webp',
    largeWidth: 1400,
    size: 'normal',
    position: '50% 45%',
  },
  {
    id: 'atelier',
    title: 'Inside the Atelier',
    caption: 'Warm light, leather chairs and time to reset.',
    category: 'Atelier',
    alt: 'Warm, brick-walled barbershop interior with leather barber chairs and mirrors.',
    small: '/images/gallery-atelier-640.webp',
    large: '/images/gallery-atelier.webp',
    largeWidth: 1600,
    size: 'wide',
    position: '50% 55%',
  },
  {
    id: 'tools',
    title: 'Tools of the Trade',
    caption: 'Kept sharp. Kept ready.',
    category: 'Equipment',
    alt: 'Barber scissors, a straight razor, a wooden comb, a brush and pomade arranged on a dark wooden counter.',
    small: '/images/gallery-tools-640.webp',
    large: '/images/gallery-tools.webp',
    largeWidth: 1200,
    size: 'tall',
    position: '50% 55%',
  },
  {
    id: 'steady',
    title: 'Steady Hands',
    caption: 'Every millimetre matters.',
    category: 'Craft',
    alt: 'Close-up of a barber steadying a comb and clippers while detailing the side of a fade.',
    small: '/images/gallery-steady-640.webp',
    large: '/images/gallery-steady.webp',
    largeWidth: 1200,
    size: 'tall',
    position: '58% 50%',
  },
];

export const testimonials: Testimonial[] = [
  {
    id: 'sample-1',
    quote:
      'Exactly the kind of place you hope to find: calm, precise and genuinely interested in getting the details right. I left feeling like a better version of myself.',
    name: 'Sample Client 01',
    service: 'Skin Fade',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-2',
    quote:
      'The consultation alone was worth it. They listened, suggested something I had not considered, and the beard shape has never looked sharper.',
    name: 'Sample Client 02',
    service: 'Beard Trimming',
    rating: 5,
    isSample: true,
  },
  {
    id: 'sample-3',
    quote:
      'A proper old-school barber experience with a modern finish. Unhurried, spotless and worth planning your week around.',
    name: 'Sample Client 03',
    service: 'Haircut + Beard Combo',
    rating: 5,
    isSample: true,
  },
];

export const navLinks = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'Gallery', href: '#gallery', id: 'gallery' },
  { label: 'Reviews', href: '#reviews', id: 'reviews' },
  { label: 'Contact', href: '#contact', id: 'contact' },
] as const;
