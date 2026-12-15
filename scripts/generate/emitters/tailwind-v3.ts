import type { Ctx, Tokens } from '../types.ts';

export function emit(t: Tokens, { write, HEADER, kebab, jsStack, paletteKeys }: Ctx): void {
  const roles = Object.keys(t.semantic.light);
  const hdColors = [...paletteKeys, ...roles].map((n) => `    '${kebab(n)}': rgb('${kebab(n)}'),`).join('\n');
  const F = t.foundations;
  const vars = (prefix: string, g: Record<string, string>, rename: Record<string, string> = {}): string =>
    JSON.stringify(Object.fromEntries(Object.keys(g).map((k) => [rename[k] ?? k, `var(--hd-${prefix}-${k})`])));
  // Line height paired with each type size in the namespaced preset: body sizes normal, mid sizes snug, display sizes
  // tight. The pairing the HexaData website uses (proposed; the tokens themselves are approved).
  const pairing: Record<string, string> = { xs: 'normal', sm: 'normal', base: 'normal', lg: 'snug', xl: 'snug', '2xl': 'snug' };
  const leading = JSON.stringify(
    Object.fromEntries(Object.keys(F.fontSize).map((k) => [k, `var(--hd-line-height-${pairing[k] ?? 'tight'})`])),
  );
  const foundationTheme = `{
  borderRadius: ${vars('radius', F.radius)},
  boxShadow: ${vars('shadow', F.shadow, { '1': 'sm', '2': 'md', '3': 'lg' })},
  fontSize: ${vars('font-size', F.fontSize)},
  transitionDuration: ${vars('duration', F.duration)},
  transitionTimingFunction: ${vars('ease', F.easing)},
  zIndex: ${vars('z', F.zIndex)},
  // CSS variables cannot be used inside @media, so breakpoints are literal values.
  screens: ${JSON.stringify(F.breakpoint)},
}`;
  write(
    'src/tailwind/preset.cjs',
    `'use strict';
/* ${HEADER} */

// \`rgb(var(--x-rgb) / <alpha-value>)\` keeps Tailwind opacity modifiers (bg-hd-cyan/50)
// working while the values stay overridable through CSS variables.
const rgb = (name) => \`rgb(var(--hd-\${name}-rgb) / <alpha-value>)\`;

const brandColors = {
  transparent: 'transparent',
  current: 'currentColor',
  inherit: 'inherit',
  black: rgb('obsidian'),
  white: rgb('white'),
  gray: { DEFAULT: rgb('grey') },
  hd: {
${hdColors}
  },
};

const fontFamily = {
  display: ${jsStack(t.fonts.display)},
  body: ${jsStack(t.fonts.body)},
  mono: ${jsStack(t.fonts.mono)},
};

/**
 * @param {{ extend?: boolean, prefix?: string }} [options]
 * Default (strict): REPLACES Tailwind's colour palette so only brand colours exist.
 * \`extend: true\`: adds brand colours alongside Tailwind's defaults.
 * \`prefix: 'hd'\`: adds everything under one prefix and leaves Tailwind's own names alone (see \`namespaced\`).
 */
const foundations = ${foundationTheme};

// Shadow levels by their token number (shadow-hd-1 … -3).
const shadows = ${JSON.stringify(Object.fromEntries(Object.keys(F.shadow).map((k) => [k, `var(--hd-shadow-${k})`])))};

// Line height for each type size in the namespaced preset (body normal, mid sizes snug, display tight).
const leading = ${leading};

/** Everything under one prefix (bg-hd-bg, font-hd-display, text-hd-lg, rounded-hd-md, shadow-hd-2, z-hd-modal), added to Tailwind's defaults. */
function namespaced(prefix) {
  if (typeof prefix !== 'string' || !/^[a-z][a-z0-9]*$/.test(prefix)) throw new TypeError(\`prefix must be lower-case letters and digits, got \${String(prefix)}\`);
  const named = (group) => Object.fromEntries(Object.entries(group).map(([k, v]) => [\`\${prefix}-\${k}\`, v]));
  return {
    theme: {
      extend: {
        colors: { [prefix]: brandColors.hd },
        fontFamily: named(fontFamily),
        borderRadius: named(foundations.borderRadius),
        boxShadow: named(shadows),
        fontSize: Object.fromEntries(Object.entries(foundations.fontSize).map(([k, v]) => [\`\${prefix}-\${k}\`, [v, { lineHeight: leading[k] }]])),
        transitionDuration: named(foundations.transitionDuration),
        transitionTimingFunction: named(foundations.transitionTimingFunction),
        zIndex: named(foundations.zIndex),
      },
    },
  };
}

function createPreset(options = {}) {
  if (options.prefix !== undefined) return namespaced(options.prefix);
  if (options.extend === true) {
    return { theme: { extend: { colors: brandColors, fontFamily, ...foundations } } };
  }
  return { theme: { colors: brandColors, ...foundations, extend: { fontFamily } } };
}

const preset = createPreset();
Object.defineProperty(preset, 'createPreset', { value: createPreset, enumerable: false });
module.exports = preset;
`,
  );
}
