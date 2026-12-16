'use strict';
/**
 * The HexaData brand lint rules for consumers, as one `no-restricted-syntax` rule that looks at string literals and
 * template text: no raw hex, rgb() or hsl() colours, no Tailwind palette or default type, radius and shadow classes.
 * Written for Tailwind set up with `createPreset({ prefix: 'hd' })`, where Tailwind's own names still exist.
 *
 * - eslintrc: module.exports is the config fragment (`{ rules }`), e.g. in .eslintrc.js
 *   `extends: [require.resolve('@hexadata/brand/eslint')]`.
 * - flat config: `...require('@hexadata/brand/eslint').flat` (or `import brand from '@hexadata/brand/eslint'`, then
 *   `...brand.flat`).
 * - Your own `no-restricted-syntax` replaces this one for the same files: spread `brand.selectors` into it instead.
 */
const RAW_COLOUR = '\\b(rgba?|hsla?)\\((?!\\s*var\\()';
const PALETTE =
  '\\b(bg|text|border|fill|stroke|ring|outline|from|to|via|divide|shadow)-(\\[#|\\[rgb|white\\b|black\\b|(gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9])';
const SCALE = '(^|[\\s:"\'`])(text-(xs|sm|base|lg|xl|[2-9]xl)|rounded(-(sm|md|lg|xl|full))?|shadow(-(sm|md|lg|xl))?)(\\s|$)';
const HEX = '#[0-9a-fA-F]{3,8}\\b';

const raw = 'Brand rule: no raw rgb()/hsl() colours. Use rgb(var(--hd-*-rgb) / a) or a role.';
const palette =
  'Brand rule: style with brand roles (bg-hd-bg, text-hd-fg, border-hd-border-subtle...), never raw or Tailwind palette colours.';

const selectors = Object.freeze(
  [
    { selector: `Literal[value=/${RAW_COLOUR}/]`, message: raw },
    { selector: `TemplateElement[value.raw=/${RAW_COLOUR}/]`, message: raw },
    { selector: `Literal[value=/${PALETTE}/]`, message: palette },
    { selector: `TemplateElement[value.raw=/${PALETTE}/]`, message: palette },
    {
      selector: `Literal[value=/${SCALE}/]`,
      message: 'Brand rule: use the brand scale (text-hd-lg, rounded-hd-lg, shadow-hd-2...), not Tailwind defaults.',
    },
    { selector: `Literal[value=/${HEX}/]`, message: 'Brand rule: no hex colours. Use the --hd-* tokens or the hd- Tailwind roles.' },
  ].map((entry) => Object.freeze(entry)),
);

const rules = Object.freeze({ 'no-restricted-syntax': ['error', ...selectors] });
const flat = Object.freeze([Object.freeze({ name: '@hexadata/brand/eslint', files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'], rules })]);

const config = { rules };
Object.defineProperty(config, 'flat', { value: flat, enumerable: false });
Object.defineProperty(config, 'selectors', { value: selectors, enumerable: false });
module.exports = config;
