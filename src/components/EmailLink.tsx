import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { SITE, mailtoUrl, webmailLinks, type EmailDraft } from "../data/site";

type Props = {
  className?: string;
  /** Link content; defaults to the email address */
  children?: ReactNode;
  draft?: EmailDraft;
};

/**
 * Email link that always gives the visitor a way to write to the firm.
 *
 * Clicking opens their email app via mailto: (with a subject filled in). Because mailto
 * silently does nothing on computers with no email app set up, a small panel also opens
 * offering Gmail, Outlook (in the browser) or copying the address.
 */
export default function EmailLink({ className = "", children, draft }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  // Open the panel on whichever side keeps it on screen
  useLayoutEffect(() => {
    if (!open || !wrapRef.current || !panelRef.current) return;
    const link = wrapRef.current.getBoundingClientRect();
    setAlignRight(link.left + panelRef.current.offsetWidth > document.documentElement.clientWidth - 8);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is shown in the panel, so it can still be copied by hand
    }
  }

  const item =
    "block w-full px-4 py-2.5 text-left text-[13px] font-medium tracking-normal normal-case text-ink hover:bg-ivory focus-visible:bg-ivory";

  return (
    <span ref={wrapRef} className="relative inline-flex">
      <a
        href={mailtoUrl(draft)}
        className={className}
        aria-expanded={open}
        aria-controls={panelId}
        // Let the mailto open as normal, and show the alternatives alongside it
        onClick={() => setOpen(true)}
      >
        {children ?? SITE.email}
      </a>

      {open && (
        <span
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Other ways to email us"
          className={`absolute top-full ${alignRight ? "right-0" : "left-0"} z-50 mt-2 block w-60 rounded-xs border border-line bg-white py-2 text-left shadow-soft`}
        >
          <span className="block px-4 pt-1 pb-2 text-[12px] leading-snug tracking-normal normal-case text-muted">
            Email app didn&rsquo;t open? Write to us with:
          </span>
          {webmailLinks(draft).map((w) => (
            <a key={w.label} href={w.url} target="_blank" rel="noopener noreferrer" className={item}>
              {w.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
          <button type="button" onClick={copy} className={`${item} flex items-center gap-2 border-t border-line`}>
            {copied ? (
              <Check aria-hidden className="size-3.5 text-gold-deep" />
            ) : (
              <Copy aria-hidden className="size-3.5 text-gold-deep" />
            )}
            {copied ? "Copied!" : "Copy email address"}
          </button>
          <span role="status" className="sr-only">
            {copied ? "Email address copied" : ""}
          </span>
        </span>
      )}
    </span>
  );
}
