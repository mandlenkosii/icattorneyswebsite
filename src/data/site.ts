/**
 * Firm details — the single source of truth.
 *
 * The top bar, header, footer, contact page and the JSON-LD on the About page
 * all read from this file, so the address, hours and contact details never drift.
 * Edit here and every page updates.
 */

export type OpeningHours = {
  /** Text shown on the site, e.g. "Monday – Friday" */
  label: string;
  /** Short form for compact places like the top bar, e.g. "Mon–Fri" */
  short: string;
  /** schema.org day names, used for structured data */
  days: string[];
  /** 24h "HH:MM"; omit both for closed days */
  opens?: string;
  closes?: string;
};

export type SocialProfile = {
  network: "instagram" | "facebook";
  label: string;
  /** Full profile link, e.g. "https://www.instagram.com/..." — leave empty to hide */
  url: string;
};

export const SITE = {
  name: "Irvin Chauke Inc",
  /** Header wordmark is rendered as `{wordmark} <gold italic>{wordmarkSuffix}</>` */
  wordmark: "Irvin Chauke",
  wordmarkSuffix: "Inc",
  slogan: "Dedicated to legal excellence",
  tagline: "Your rights. Our commitment.",
  promise: "Discretion. Integrity. Personal attention.",
  description:
    "Irvin Chauke Inc is a Johannesburg law firm offering personal, discreet legal services in commercial, corporate, labour, family, property, estates, insurance and litigation matters.",
  url: "https://icattorneys.co.za",

  director: {
    name: "Irvin Chauke",
    title: "Director",
    qualification: "LLB",
    university: "University of the Witwatersrand",
    universityShort: "Wits",
    admitted: 2018,
  },

  phone: {
    display: "+27 78 962 2026",
    /** International format, used in structured data */
    e164: "+27789622026",
    /** Used for https://wa.me/<number> — digits only, no "+" */
    whatsapp: "27789622026",
  },
  email: "ivirn@icattorneys.co.za",
  /**
   * Social profiles. Paste each full profile URL into `url`; a profile only
   * appears on the site (contact page and footer) once its url is filled in.
   */
  social: [
    { network: "instagram", label: "Instagram", url: "" },
    { network: "facebook", label: "Facebook", url: "" },
  ] as SocialProfile[],

  address: {
    street: "8 Hillside Rd",
    suburb: "Parktown",
    city: "Johannesburg",
    postalCode: "2193",
    province: "Gauteng",
    country: "South Africa",
    countryCode: "ZA",
  },

  hours: [
    {
      label: "Monday – Friday",
      short: "Mon–Fri",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "17:00",
    },
    {
      label: "Saturday & Sunday",
      short: "Sat–Sun",
      days: ["Saturday", "Sunday"],
    },
  ] as OpeningHours[],
  hoursNote: "All times South African Standard Time",

  /** Images live in /public. */
  images: {
    logo: "/logo.jpeg",
    /** The hero photo itself is set in styles.css (.bg-hero) so browsers can pick WebP or JPG. */
    /** CSS background-position for the hero photo — which part of the image stays in frame */
    heroFocus: "66% 30%",
    /** Social share image (og:image), 1200×630 */
    share: "/og-image.jpg",
  },

  /** Credit line shown in the footer if the hero photo requires attribution, e.g. { text: "Photo: …", url: "…" } */
  photoCredit: null as { text: string; url: string } | null,
} as const;

/** "8 Hillside Rd, Parktown, Johannesburg, 2193" */
export function addressLine(includeCountry = false): string {
  const a = SITE.address;
  const parts: string[] = [a.street, a.suburb, a.city, a.postalCode];
  if (includeCountry) parts.push(a.province, a.country);
  return parts.join(", ");
}

/** "08:00–17:00" or "Closed" */
export function formatHours(h: OpeningHours): string {
  return h.opens && h.closes ? `${h.opens}–${h.closes}` : "Closed";
}

const mapQuery = encodeURIComponent(addressLine(true));

/** Google Maps pin for the office */
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

/** Embeddable Google Map (no API key needed) */
export const mapsEmbedUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`;

/**
 * Turn-by-turn directions to the office from the visitor's location.
 * On phones these open the installed navigation app.
 */
export const DIRECTIONS = [
  { label: "Google Maps", url: `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}` },
  { label: "Waze", url: `https://waze.com/ul?q=${mapQuery}&navigate=yes` },
  { label: "Apple Maps", url: `https://maps.apple.com/?daddr=${mapQuery}` },
] as const;

/** Default "get directions" link — Google Maps works on every device */
export const directionsUrl = DIRECTIONS[0].url;

/** Click-to-call link — the same number as WhatsApp */
export const telUrl = `tel:${SITE.phone.e164}`;

export type EmailDraft = { subject?: string; body?: string };

const DEFAULT_SUBJECT = "Enquiry from your website";

/** mailto: link that opens the visitor's email app with the firm's address and a subject filled in */
export const mailtoUrl = ({ subject = DEFAULT_SUBJECT, body }: EmailDraft = {}) => {
  const params = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  // mailto expects %20 for spaces, not "+"
  return `mailto:${SITE.email}?${params.toString().replace(/\+/g, "%20")}`;
};

/**
 * Web-mail alternatives for visitors with no email app set up (mailto then does nothing).
 * Each opens a new message to the firm, already addressed, in the browser.
 */
export const webmailLinks = ({ subject = DEFAULT_SUBJECT, body = "" }: EmailDraft = {}) => {
  const to = encodeURIComponent(SITE.email);
  const su = encodeURIComponent(subject);
  const b = encodeURIComponent(body);
  return [
    { label: "Gmail", url: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${b}` },
    { label: "Outlook", url: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${su}&body=${b}` },
  ];
};

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${SITE.phone.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/practice-areas", label: "Practice Areas" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

/** Every public page — listed in the sitemap.xml generated at build time (see vite.config.ts) */
export const SITEMAP_PATHS = [...NAV_LINKS.map((l) => l.to), "/privacy"];
