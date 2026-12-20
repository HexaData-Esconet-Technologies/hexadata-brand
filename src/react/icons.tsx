import type { ReactElement, SVGProps } from 'react';

/**
 * The HexaData UI glyphs: 24-unit stroke icons drawn in `currentColor` (2-unit round strokes), so they take the colour of the
 * text around them. Decorative by default (aria-hidden); pass `title` when the icon alone carries meaning. No platform or
 * third-party marks: those are other companies' trademarks and are not part of the brand.
 */
const GLYPHS = {
  'arrow-right': { size: 16, body: <path d="M5 12h14M13 6l6 6-6 6" /> },
  'arrow-up': { size: 20, body: <path d="M12 19V5M6 11l6-6 6 6" /> },
  'chevron-down': { size: 16, body: <path d="m6 9 6 6 6-6" /> },
  close: { size: 20, body: <path d="M6 6l12 12M18 6 6 18" /> },
  copy: { size: 20, body: <path d="M9 9h10v11H9zM5 15V4h10" /> },
  english: { size: 20, body: <path d="M5 20 12 4l7 16M7.7 14h8.6" /> },
  expand: { size: 20, body: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /> },
  external: { size: 14, body: <path d="M7 17 17 7M8 7h9v9" /> },
  hindi: {
    size: 20,
    body: (
      <>
        <path d="M4 5h16M16 5v15M8 12.5h8" />
        <path d="M5.5 9.2c1.3-1.9 6.5-1.8 6.5.8 0 1.6-1.7 2.5-3.7 2.5 2.5 0 4.4 1.1 4.4 3.3 0 3-4.9 3.7-7.2 1.4" />
      </>
    ),
  },
  menu: { size: 20, body: <path d="M4 7h16M4 12h16M4 17h16" /> },
  pause: { size: 20, body: <path d="M9 5v14M15 5v14" /> },
  play: { size: 20, body: <path d="M8 5.5v13l10-6.5z" /> },
  search: {
    size: 20,
    body: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  },
  share: { size: 20, body: <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" /> },
  'sound-off': {
    size: 20,
    body: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4z" />
        <path d="m16 9 5 6M21 9l-5 6" />
      </>
    ),
  },
  'sound-on': {
    size: 20,
    body: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      </>
    ),
  },
  user: {
    size: 20,
    body: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-3.9 3.6-6 8-6s8 2.1 8 6" />
      </>
    ),
  },
} as const satisfies Record<string, { size: number; body: ReactElement }>;

/** Name of a glyph in the HexaData UI icon set. */
export type IconName = keyof typeof GLYPHS;

/** Every glyph name in the UI icon set, sorted. */
export const ICON_NAMES: readonly IconName[] = Object.freeze(Object.keys(GLYPHS).sort() as IconName[]);

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'ref'> {
  name: IconName;
  /** Width and height in px. Defaults to the glyph's own size (16 for arrow-right and chevron-down, 14 for external, else 20). */
  size?: number;
  /** Accessible name. Set it only when the icon alone carries meaning; otherwise the icon is hidden from assistive tech. */
  title?: string;
}

/** One glyph of the HexaData UI icon set as an inline SVG in `currentColor`. Decorative unless `title` is set. */
export function Icon({ name, size, title, ...rest }: IconProps): ReactElement {
  const glyph = GLYPHS[name];
  const px = size ?? glyph.size;
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const };
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...a11y}
      {...rest}
    >
      {glyph.body}
    </svg>
  );
}
