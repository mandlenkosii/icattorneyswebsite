import { useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import type { LucideIcon } from "lucide-react";
import { Clock, Info, Mail, MapPin, MessageCircle, Navigation, Phone, Plus } from "lucide-react";
import Seo from "../components/Seo";
import SocialIcon from "../components/SocialIcon";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import {
  DIRECTIONS,
  SITE,
  addressLine,
  directionsUrl,
  formatHours,
  mapsEmbedUrl,
  mailtoUrl,
  mapsUrl,
  telUrl,
  webmailLinks,
  whatsappUrl,
  type EmailDraft,
} from "../data/site";
import EmailLink from "../components/EmailLink";
import { FAQS } from "../data/content";
import { PRACTICES, findPractice } from "../data/practices";

type Channel = "whatsapp" | "email";

type FormValues = {
  name: string;
  contact: string;
  practice: string;
  message: string;
};

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
/** 9–15 digits, allowing spaces, brackets, dashes and a leading + (e.g. 078 123 4567, +27 78 123 4567) */
const isPhone = (s: string) => /^\+?[\d\s()-]+$/.test(s.trim()) && /^\d{9,15}$/.test(s.replace(/\D/g, ""));

/** Returns an error message, or "" when the value is fine. Empty required fields are handled by the browser. */
const VALIDATE: Partial<Record<keyof FormValues, (value: string) => string>> = {
  name: (v) => (v.trim() ? "" : "Please enter your name."),
  contact: (v) =>
    isEmail(v) || isPhone(v) ? "" : "Please enter an email address or a phone number we can reach you on.",
  message: (v) => (v.trim().length >= 10 ? "" : "Please tell us a little more about your matter."),
};

function buildMessage(v: FormValues) {
  const practice = findPractice(v.practice)?.fullName ?? "General enquiry";
  return [
    `Hello ${SITE.name},`,
    "",
    `My name is ${v.name.trim()}.`,
    `Practice area: ${practice}`,
    `Contact details: ${v.contact.trim()}`,
    "",
    v.message.trim(),
  ].join("\n");
}

export default function Contact() {
  const [params] = useSearchParams();
  const preselected = findPractice(params.get("practice"))?.slug ?? "";
  const [values, setValues] = useState<FormValues>({
    name: "",
    contact: "",
    practice: preselected,
    message: "",
  });
  const [opened, setOpened] = useState<Channel | null>(null);
  /** The last email the form prepared, so it can be re-opened in Gmail or Outlook */
  const [emailDraft, setEmailDraft] = useState<EmailDraft | null>(null);

  // Follow ?practice= changes while already on this page (e.g. footer links)
  const [lastPreselected, setLastPreselected] = useState(preselected);
  if (lastPreselected !== preselected) {
    setLastPreselected(preselected);
    setValues((v) => ({ ...v, practice: preselected }));
  }
  const ids = useId();

  const update =
    (field: keyof FormValues) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      // The browser shows this message (and blocks sending) until the field is valid
      e.target.setCustomValidity(VALIDATE[field]?.(e.target.value) ?? "");
      setValues((v) => ({ ...v, [field]: e.target.value }));
    };

  // Nothing is sent to a server: the enquiry is handed to WhatsApp or the visitor's email app.
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel: Channel = submitter?.value === "email" ? "email" : "whatsapp";
    const body = buildMessage(values);

    if (channel === "whatsapp") {
      window.open(whatsappUrl(body), "_blank", "noopener,noreferrer");
    } else {
      const practice = findPractice(values.practice)?.title ?? "General enquiry";
      const draft = { subject: `Website enquiry: ${practice} — ${values.name.trim()}`, body };
      setEmailDraft(draft);
      window.location.href = mailtoUrl(draft);
    }
    setOpened(channel);
  }

  const label = "mb-2 block text-[12px] font-semibold tracking-[0.06em] uppercase";

  return (
    <>
      <Seo
        title="Contact"
        path="/contact"
        description={`Contact ${SITE.name} in ${SITE.address.suburb}, ${SITE.address.city}. Send an enquiry via WhatsApp or email, or call ${SITE.phone.display}.`}
      />

      <PageHeader
        crumb="Contact"
        eyebrow="Contact"
        title={
          <>
            Discuss your legal <em className="text-gold italic">matter</em>
          </>
        }
        intro={<p>Tell us briefly about your matter and how to reach you. Your enquiry is treated in confidence.</p>}
      />

      <section className="py-24">
        <div className="container-site grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {/* Enquiry form */}
          <div className="relative rounded-xs border border-line bg-white p-7 shadow-soft sm:p-12">
            <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 bg-gold" />
            <p className="eyebrow mb-4 text-gold-deep">Enquiry form</p>
            <h2 className="mb-10 text-[36px]">Send an enquiry</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${ids}-name`} className={label}>
                    Full name <span className="text-gold-deep">*</span>
                  </label>
                  <input
                    id={`${ids}-name`}
                    className="field"
                    required
                    autoComplete="name"
                    value={values.name}
                    onChange={update("name")}
                  />
                </div>
                <div>
                  <label htmlFor={`${ids}-contact`} className={label}>
                    Email or phone <span className="text-gold-deep">*</span>
                  </label>
                  <input
                    id={`${ids}-contact`}
                    className="field"
                    required
                    autoComplete="email"
                    placeholder="you@example.com or 078 123 4567"
                    value={values.contact}
                    onChange={update("contact")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`${ids}-practice`} className={label}>
                  Practice area
                </label>
                <select
                  id={`${ids}-practice`}
                  className="field"
                  value={values.practice}
                  onChange={update("practice")}
                >
                  <option value="">General enquiry / not sure</option>
                  {PRACTICES.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={`${ids}-message`} className={label}>
                  Your message <span className="text-gold-deep">*</span>
                </label>
                <textarea
                  id={`${ids}-message`}
                  className="field min-h-40 resize-y"
                  required
                  rows={6}
                  value={values.message}
                  onChange={update("message")}
                  aria-describedby={`${ids}-privacy`}
                />
                <p id={`${ids}-privacy`} className="mt-2 text-[12px] text-muted">
                  Please share only the essentials here; we can discuss details in confidence.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="submit" name="channel" value="whatsapp" className="btn btn-dark">
                  <MessageCircle aria-hidden className="size-4 text-gold" /> Send via WhatsApp
                </button>
                <button type="submit" name="channel" value="email" className="btn btn-outline">
                  <Mail aria-hidden className="size-4" /> Send via Email
                </button>
              </div>

              <p className="flex gap-2 text-[12px] text-muted">
                <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-gold-deep" />
                <span>
                  These buttons open WhatsApp or your email app with your message prefilled. Nothing is sent from
                  this website — you must press send in WhatsApp or your email app to deliver your enquiry. See our{" "}
                  <Link to="/privacy" className="underline">
                    privacy notice
                  </Link>
                  .
                </span>
              </p>

              <div role="status" aria-live="polite">
                {opened === "whatsapp" && (
                  <p className="rounded-xs border border-gold/60 bg-ivory p-4 text-[13px]">
                    WhatsApp should now be open in a new tab with your message ready. Your enquiry has not been sent
                    yet — please press send in WhatsApp. If nothing opened, email us at{" "}
                    <EmailLink className="underline" /> or call{" "}
                    <a className="underline" href={telUrl}>
                      {SITE.phone.display}
                    </a>
                    .
                  </p>
                )}
                {opened === "email" && emailDraft && (
                  <div className="rounded-xs border border-gold/60 bg-ivory p-4 text-[13px]">
                    <p>
                      Your email app should now be open with your message ready. Your enquiry has not been sent yet —
                      please press send in your email app.
                    </p>
                    <p className="mt-3 font-semibold text-ink">Email app didn&rsquo;t open? Send the same message with:</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {webmailLinks(emailDraft).map((w) => (
                        <a
                          key={w.label}
                          href={w.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline px-4 py-2"
                        >
                          {w.label}
                          <span className="sr-only"> (opens in a new tab with your message written)</span>
                        </a>
                      ))}
                    </div>
                    <p className="mt-3">
                      Or call{" "}
                      <a className="underline" href={telUrl}>
                        {SITE.phone.display}
                      </a>
                      .
                    </p>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Contact details */}
          <div className="space-y-10">
            <ContactBlock icon={MapPin} title="Location">
              <address className="not-italic">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-line underline-offset-4 hover:decoration-gold"
                >
                  {SITE.address.street}
                  <br />
                  {SITE.address.suburb}, {SITE.address.city}, {SITE.address.postalCode}
                  <br />
                  {SITE.address.province}, {SITE.address.country}
                  <span className="sr-only"> (opens Google Maps in a new tab)</span>
                </a>
              </address>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-[12px] font-semibold tracking-[0.06em] text-ink uppercase hover:border-gold"
                >
                  <Navigation aria-hidden className="size-3.5" /> Get directions
                  <span className="sr-only">(opens Google Maps in a new tab)</span>
                </a>
                <a href="#map" className="text-[12px] text-muted underline-offset-4 hover:text-ink hover:underline">
                  View map below
                </a>
              </div>
            </ContactBlock>

            <ContactBlock icon={Clock} title="Working hours">
              <dl className="space-y-1">
                {SITE.hours.map((h) => (
                  <div key={h.label} className="flex justify-between gap-6 border-b border-line pb-1">
                    <dt>{h.label}</dt>
                    <dd className="text-ink">{formatHours(h)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-[12px]">{SITE.hoursNote}</p>
            </ContactBlock>

            <ContactBlock icon={Phone} title="Call, email or WhatsApp">
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Phone aria-hidden className="size-3.5 text-gold-deep" />
                  <a href={telUrl} className="text-ink hover:underline">
                    <span className="sr-only">Call </span>
                    {SITE.phone.display}
                  </a>
                  <span className="text-[12px]">(Call)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail aria-hidden className="size-3.5 text-gold-deep" />
                  <EmailLink className="text-ink hover:underline" />
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle aria-hidden className="size-3.5 text-gold-deep" />
                  <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="text-ink hover:underline">
                    {SITE.phone.display}
                    <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
                  </a>
                  <span className="text-[12px]">(WhatsApp)</span>
                </li>
                {SITE.social
                  .filter((s) => s.url)
                  .map((s) => (
                    <li key={s.network} className="flex items-center gap-2">
                      <SocialIcon network={s.network} className="size-3.5 text-gold-deep" />
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-ink hover:underline">
                        {s.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
              </ul>
            </ContactBlock>
          </div>
        </div>
      </section>

      <MapPanel />

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="py-28">
        <div className="container-site grid gap-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-24">
          <Reveal>
            <p className="eyebrow mb-5 text-gold-deep">Questions</p>
            <h2 id="faq-heading" className="text-[42px] leading-[1.05] sm:text-[52px]">
              Before you <em className="text-gold-deep italic">get in touch</em>
            </h2>
          </Reveal>
          <Reveal delay={120} className="border-t border-line">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-serif text-[22px] leading-snug [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus
                    aria-hidden
                    className="size-4 shrink-0 text-gold-deep transition-transform duration-300 group-open:rotate-45"
                  />
                </summary>
                <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}

/**
 * Interactive Google Map of the office, with a card offering turn-by-turn
 * directions in Google Maps, Waze or Apple Maps. The iframe is lazy-loaded,
 * so nothing is requested from Google until the visitor scrolls near it.
 */
function MapPanel() {
  return (
    <section
      id="map"
      aria-labelledby="map-heading"
      className="relative scroll-mt-24 border-y border-line bg-ink md:h-[480px]"
    >
      <iframe
        title={`Google Map showing ${SITE.name} at ${addressLine()}`}
        src={mapsEmbedUrl}
        className="h-[340px] w-full border-0 grayscale-[0.35] sepia-[0.1] md:absolute md:inset-0 md:h-full"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />

      {/* Directions card: below the map on phones, floating over it from md up */}
      <div className="pointer-events-none md:absolute md:inset-0 md:flex md:items-center">
        <div className="container-site py-8 md:py-0">
          <div className="pointer-events-auto max-w-sm bg-ink p-7 text-ivory md:shadow-soft md:ring-1 md:ring-gold/30">
            <p className="eyebrow mb-4 text-gold">Visit us</p>
            <h2 id="map-heading" className="font-serif text-[30px] leading-tight">
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                {SITE.address.street}, {SITE.address.suburb}
                <span className="sr-only"> (opens Google Maps in a new tab)</span>
              </a>
            </h2>
            <p className="mt-1 text-[13px] text-ivory/65">
              {SITE.address.city}, {SITE.address.postalCode} · {SITE.address.province}
            </p>

            <p className="mt-6 mb-3 text-[11px] font-semibold tracking-[0.16em] text-ivory/50 uppercase">
              Navigate with
            </p>
            <ul className="flex flex-wrap gap-2">
              {DIRECTIONS.map((d, i) => (
                <li key={d.label}>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn px-4 py-2.5 ${i === 0 ? "btn-gold" : "border-ivory/25 text-ivory hover:border-gold hover:text-gold"}`}
                  >
                    {i === 0 && <Navigation aria-hidden className="size-3.5" />}
                    {d.label}
                    <span className="sr-only"> — directions (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactBlock({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white">
        <Icon aria-hidden strokeWidth={1.3} className="size-5 text-gold-deep" />
      </span>
      <div className="flex-1 text-muted">
        <h2 className="mb-2 text-[26px] text-ink">{title}</h2>
        {children}
      </div>
    </div>
  );
}
