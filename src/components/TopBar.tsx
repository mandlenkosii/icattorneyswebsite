import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE, addressLine, directionsUrl, formatHours, telUrl, whatsappUrl } from "../data/site";
import EmailLink from "./EmailLink";

export default function TopBar() {
  const weekdays = SITE.hours[0];
  return (
    <div className="bg-ink text-[11px] tracking-[0.06em] text-ivory/75">
      <div className="container-site flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 hover:text-ivory sm:inline-flex"
          >
            <MapPin aria-hidden className="size-3 text-gold" />
            {addressLine()}
            <span className="sr-only"> — get directions (opens Google Maps in a new tab)</span>
          </a>
          <span className="hidden items-center gap-2 lg:inline-flex">
            <Clock aria-hidden className="size-3 text-gold" />
            {weekdays.short} {formatHours(weekdays)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <a href={telUrl} className="inline-flex items-center gap-2 hover:text-ivory">
            <Phone aria-hidden className="size-3 text-gold" />
            <span className="sr-only">Call </span>
            {SITE.phone.display}
          </a>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory">
            <MessageCircle aria-hidden className="size-3 text-gold" />
            WhatsApp
            <span className="sr-only"> {SITE.phone.display} (opens in a new tab)</span>
          </a>
          <EmailLink className="inline-flex items-center gap-2 hover:text-ivory">
            <Mail aria-hidden className="size-3 text-gold" />
            {SITE.email}
          </EmailLink>
        </div>
      </div>
    </div>
  );
}
