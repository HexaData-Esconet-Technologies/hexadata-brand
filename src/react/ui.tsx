import { useEffect, useId, useRef, useState } from 'react';
import type {
  AnchorHTMLAttributes,
  ComponentType,
  DialogHTMLAttributes,
  ElementType,
  HTMLAttributes,
  KeyboardEvent,
  ReactElement,
  ReactNode,
} from 'react';
import { cx } from './components.js';
import { Icon } from './icons.js';

/**
 * Page-level UI primitives (section head, link cards, dialog, tabs, skeletons, CTA band, page hero), thin wrappers over the
 * .hd-* CSS (import '@hexadata/brand/all.css'). No styles of their own, no storage, no network, no framework imports: links,
 * labels and translated text come in as props, and a router's link component can be passed as `as`.
 */

/** A link component such as Next.js `Link` (anything that renders an <a> from anchor props). Defaults to a plain <a>. */
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

// ---------- SectionHead ----------

export interface SectionHeadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'id'> {
  /** The eyebrow above the heading (`.hd-eyebrow`). */
  kicker?: ReactNode;
  title: ReactNode;
  /** The lead paragraph under the heading (`.hd-lead`). */
  lead?: ReactNode;
  /** Id of the <h2>, for a section's aria-labelledby. */
  id?: string;
  /** `center` centres the block (closing bands, narrow intros). */
  align?: 'start' | 'center';
}
/** A section's heading block: eyebrow, h2 and lead (`.hd-section-head`). `children` sit under the lead. */
export function SectionHead({ kicker, title, lead, id, align = 'start', className, children, ...rest }: SectionHeadProps): ReactElement {
  return (
    <div className={cx('hd-section-head', align === 'center' && 'hd-section-head--center', className)} {...rest}>
      {kicker ? <p className="hd-eyebrow">{kicker}</p> : null}
      <h2 id={id}>{title}</h2>
      {lead ? <p className="hd-lead">{lead}</p> : null}
      {children}
    </div>
  );
}

// ---------- LinkCard, CardCta, SeeAllLink ----------

export interface LinkCardProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Opens in a new tab (target="_blank", rel="noopener noreferrer"). Say so in the card's text for screen readers. */
  external?: boolean;
  /** Lays a compact card out in one row (an icon beside a label). */
  horizontal?: boolean;
  /** Link component to render, e.g. Next.js `Link`. Defaults to <a>. */
  as?: LinkComponent;
}
/** A card that is one link as a whole, pulled out on hover and focus (`.hd-card .hd-card--interactive .hd-link-card`). */
export function LinkCard({ external, horizontal, as, className, ...rest }: LinkCardProps): ReactElement {
  const Link: ElementType = as ?? 'a';
  return (
    <Link
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cx('hd-card hd-card--interactive hd-link-card', horizontal && 'hd-link-card--horizontal', className)}
      {...rest}
    />
  );
}

/** The call to action at the foot of a LinkCard: accent text and an arrow, pushed to the bottom of the card (`.hd-card-cta`). */
export function CardCta({ className, children, ...rest }: HTMLAttributes<HTMLSpanElement>): ReactElement {
  return (
    <span className={cx('hd-card-cta', className)} {...rest}>
      {children}
      <Icon name="arrow-right" />
    </span>
  );
}

export interface SeeAllLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Link component to render, e.g. Next.js `Link`. Defaults to <a>. */
  as?: LinkComponent;
}
/** A standalone "see all" link with an arrow, under or beside a list of cards (`.hd-link .hd-see-all`, 44 px target). */
export function SeeAllLink({ as, className, children, ...rest }: SeeAllLinkProps): ReactElement {
  const Link: ElementType = as ?? 'a';
  return (
    <Link className={cx('hd-link hd-see-all', className)} {...rest}>
      {children}
      <Icon name="arrow-right" />
    </Link>
  );
}

// ---------- Dialog ----------

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'open' | 'onClose'> {
  /** Controlled: the dialog is shown as a modal (showModal) while true. */
  open: boolean;
  /** Called on Esc, a backdrop click and any close of the native dialog. Set `open` to false here. */
  onClose: () => void;
  /** Id of the dialog's heading (aria-labelledby). Use `aria-label` when there is no visible heading. */
  labelledBy?: string;
}
/**
 * Modal dialog on the native <dialog> (`.hd-dialog`): the browser supplies the focus trap, Esc, the inert background, the
 * backdrop and focus return to the opener. Controlled by `open`; `onClose` fires on Esc, a backdrop click and every close.
 */
export function Dialog({ open, onClose, labelledBy, className, onClick, children, ...rest }: DialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    // The backdrop click is a pointer shortcut only; Esc and the buttons inside are the keyboard paths.
    <dialog
      ref={ref}
      className={cx('hd-dialog', className)}
      aria-labelledby={labelledBy}
      {...rest}
      onClose={onClose}
      onClick={(e) => {
        onClick?.(e);
        if (e.target === ref.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

// ---------- Tabs ----------

export interface TabItem {
  /** Stable key for the tab. */
  id: string;
  label: ReactNode;
  panel: ReactNode;
}
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  tabs: readonly TabItem[];
  /** Accessible name of the tab list (aria-label). */
  label: string;
  /** Index of the tab selected first. Default 0. */
  defaultIndex?: number;
  /** Called with the index of the newly selected tab. */
  onChange?: (index: number) => void;
  /** Extra classes for the tab list (`.hd-tabs`). */
  listClassName?: string;
}
/**
 * WAI-ARIA tabs (`.hd-tabs` + `.hd-tab-panel`): automatic activation with Left/Right arrows (wrapping), Home and End; one tab
 * stop. Panels may be server-rendered nodes; hidden panels stay in the DOM with the `hidden` attribute.
 */
export function Tabs({ tabs, label, defaultIndex = 0, onChange, listClassName, ...rest }: TabsProps): ReactElement {
  const base = useId();
  const [active, setActive] = useState(defaultIndex);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.max(0, Math.min(active, tabs.length - 1));
  const select = (i: number): void => {
    setActive(i);
    if (i !== current) onChange?.(i);
  };
  const move = (to: number): void => {
    const next = (to + tabs.length) % tabs.length;
    select(next);
    buttons.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowRight') move(current + 1);
    else if (e.key === 'ArrowLeft') move(current - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(tabs.length - 1);
    else return;
    e.preventDefault();
  };
  return (
    <div {...rest}>
      <div role="tablist" aria-label={label} className={cx('hd-tabs', listClassName)}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={i === current}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={i === current ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={onKey}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${base}-panel-${i}`}
          aria-labelledby={`${base}-tab-${i}`}
          hidden={i !== current}
          className="hd-tab-panel"
        >
          {t.panel}
        </div>
      ))}
    </div>
  );
}

// ---------- Skeletons ----------

/**
 * A loading placeholder (`.hd-skeleton`: alt surface, hairline, a calm pulse that stops under reduced motion). Decorative
 * (aria-hidden): give it the size of the content it stands in for, and put aria-busy plus a LoadingStatus on the region.
 */
export function Skeleton({ className, ...rest }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return <div aria-hidden="true" className={cx('hd-skeleton', className)} {...rest} />;
}

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of text-height bars. Default 3. */
  lines?: number;
}
/** `lines` text-height bars; the last one is shorter, like a paragraph (`.hd-skeleton-text`). Decorative. */
export function SkeletonText({ lines = 3, className, ...rest }: SkeletonTextProps): ReactElement {
  return (
    <div aria-hidden="true" className={cx('hd-skeleton-text', className)} {...rest}>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="hd-skeleton" />
      ))}
    </div>
  );
}

export interface LoadingStatusProps extends HTMLAttributes<HTMLParagraphElement> {
  /** The announcement, e.g. a translated "Loading…". Rendered as given. */
  label: string;
}
/** Screen-reader announcement for a region that is loading (role="status", visually hidden). Pair with aria-busy on the region. */
export function LoadingStatus({ label, className, ...rest }: LoadingStatusProps): ReactElement {
  return (
    <p role="status" className={cx('hd-sr-only', className)} {...rest}>
      {label}
    </p>
  );
}

// ---------- CtaBand ----------

export interface CtaBandProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'id'> {
  /** Id of the heading; the section is labelled by it. */
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  /** The buttons, usually a Button or ButtonLink row. */
  actions: ReactNode;
  /** Decoration behind the content (positioned by the caller, e.g. absolute with a negative z-index). Rendered first. */
  decoration?: ReactNode;
}
/** A centred call-to-action band to close a page: heading, optional lead, a row of buttons (`.hd-band-cta .hd-cta-band`). */
export function CtaBand({ id, title, lead, actions, decoration, className, ...rest }: CtaBandProps): ReactElement {
  return (
    <section aria-labelledby={id} className={cx('hd-section hd-surface-alt hd-band-cta hd-cta-band', className)} {...rest}>
      {decoration}
      <div className="hd-container">
        <h2 id={id} className="hd-cta-band__title">
          {title}
        </h2>
        {lead ? <p className="hd-lead hd-cta-band__lead">{lead}</p> : null}
        <div className="hd-cluster hd-cta-band__actions">{actions}</div>
      </div>
    </section>
  );
}

// ---------- PageHero ----------

export interface PageHeroProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  eyebrow?: ReactNode;
  /** The page's <h1>. */
  title: ReactNode;
  lead?: ReactNode;
  /** Short tags under the copy, rendered as a list of badges. */
  chips?: readonly string[];
  /** Buttons between the lead and the chips (stacked on small screens, in a row from 40rem). */
  actions?: ReactNode;
  /** A card beside the copy: the hero becomes two columns from 64rem and the copy drops its measure. */
  aside?: ReactNode;
  /** Decoration behind the content (positioned by the caller). Rendered first. */
  decoration?: ReactNode;
}
/** Page hero on the alternate surface band: eyebrow, h1, lead, actions and chips, optionally beside an aside (`.hd-page-hero`). */
export function PageHero({
  eyebrow,
  title,
  lead,
  chips,
  actions,
  aside,
  decoration,
  className,
  children,
  ...rest
}: PageHeroProps): ReactElement {
  const copy = (
    <>
      {eyebrow ? <p className="hd-eyebrow">{eyebrow}</p> : null}
      <h1 className={aside ? undefined : 'hd-page-hero__title'}>{title}</h1>
      {lead ? <p className="hd-lead">{lead}</p> : null}
      {actions ? <div className="hd-page-hero__actions">{actions}</div> : null}
      {chips?.length ? (
        <ul className="hd-cluster hd-page-hero__chips">
          {chips.map((c) => (
            <li key={c} className="hd-badge">
              {c}
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </>
  );
  return (
    <section className={cx('hd-surface-alt hd-band hd-section hd-page-hero', className)} {...rest}>
      {decoration}
      {aside ? (
        <div className="hd-container hd-page-hero__split">
          <div className="hd-page-hero__copy">{copy}</div>
          {aside}
        </div>
      ) : (
        <div className="hd-container">{copy}</div>
      )}
    </section>
  );
}
