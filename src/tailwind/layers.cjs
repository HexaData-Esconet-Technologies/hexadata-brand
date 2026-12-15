'use strict';
/**
 * Tailwind v3 plugin: loads the shipped brand CSS into Tailwind's own layers, so it works exactly as shipped next to
 * Preflight.
 *
 * Why: the brand CSS sits in native `@layer hd-base, hd-components, hd-utilities`. Tailwind 3's Preflight (and any other
 * unlayered reset) beats every layered rule, so `.hd-btn` would lose to `button { background: transparent }`. This plugin
 * re-emits the declarations 1:1 from the files in this package (nothing is copied by hand):
 *   components.css `hd-components` -> Tailwind `components`   (after Preflight, before utilities)
 *   components.css `hd-utilities`  -> Tailwind `utilities`
 *   base.css `hd-base`             -> Tailwind `base`, scoped under `:where(.<scope>)` (zero specificity), so pages that
 *                                     are not migrated keep their own heading, link and focus styles.
 * The `--hd-*` tokens still come from `@hexadata/brand/css`. Tailwind v4 needs none of this: it is layered already.
 *
 * Zero dependencies: a small parser for the package's own stylesheets, which are plain CSS without nesting.
 */
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const cssDir = join(__dirname, '..', 'css');

/** Split on top-level commas (not inside parentheses, brackets or strings). */
function splitList(text) {
  const out = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out.map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
}

/** Parse CSS into rules ({ selectors, nodes }), at-rules ({ name, params, nodes? }) and declarations ({ prop, value }). */
function parse(css) {
  let i = 0;
  const statement = (text, nodes) => {
    const t = text.trim();
    if (!t) return;
    if (t.startsWith('@')) {
      const m = /^@([\w-]+)\s*([\s\S]*)$/.exec(t);
      nodes.push({ type: 'atrule', name: m[1], params: m[2].trim().replace(/\s+/g, ' ') });
      return;
    }
    const colon = t.indexOf(':');
    if (colon < 0) throw new Error(`hexadata layers: cannot read "${t}"`);
    const prop = t.slice(0, colon).trim();
    let value = t.slice(colon + 1).trim();
    const important = /!\s*important$/i.test(value);
    if (important) value = value.replace(/\s*!\s*important$/i, '');
    nodes.push({ type: 'decl', prop, value: prop.startsWith('--') ? value : value.replace(/\s+/g, ' '), important });
  };
  const block = () => {
    const nodes = [];
    let buf = '';
    let depth = 0;
    while (i < css.length) {
      const c = css[i];
      if (c === '/' && css[i + 1] === '*') {
        const end = css.indexOf('*/', i + 2);
        i = end < 0 ? css.length : end + 2;
        continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1;
        while (j < css.length && css[j] !== c) j += css[j] === '\\' ? 2 : 1;
        buf += css.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      if (c === '(') depth++;
      else if (c === ')') depth--;
      if (depth === 0 && c === '{') {
        i++;
        const head = buf.trim();
        buf = '';
        const children = block();
        if (head.startsWith('@')) {
          const m = /^@([\w-]+)\s*([\s\S]*)$/.exec(head);
          nodes.push({ type: 'atrule', name: m[1], params: m[2].trim().replace(/\s+/g, ' '), nodes: children });
        } else nodes.push({ type: 'rule', selectors: splitList(head), nodes: children });
        continue;
      }
      if (depth === 0 && c === '}') {
        i++;
        statement(buf, nodes);
        return nodes;
      }
      if (depth === 0 && c === ';') {
        i++;
        statement(buf, nodes);
        buf = '';
        continue;
      }
      buf += c;
      i++;
    }
    statement(buf, nodes);
    return nodes;
  };
  return block();
}

/** Take the children of every `@layer name { }` block (blocks of the same name are joined) and drop the order statements. */
function unwrapLayers(nodes) {
  const layers = {};
  for (const node of nodes)
    if (node.type === 'atrule' && node.name === 'layer' && node.nodes)
      (layers[node.params] = layers[node.params] || []).push(...node.nodes);
  return layers;
}

/** Scope base rules under `:where(.scope)` and drop what Preflight and the page already own. */
function scopeBase(nodes, scope, inKeyframes = false) {
  const where = `:where(.${scope})`;
  const out = [];
  for (const node of nodes) {
    if (node.type === 'atrule') {
      if (!node.nodes) {
        out.push(node);
        continue;
      }
      const children = scopeBase(node.nodes, scope, inKeyframes || /keyframes$/i.test(node.name));
      if (children.length) out.push({ ...node, nodes: children });
      continue;
    }
    if (node.type !== 'rule' || inKeyframes) {
      out.push(node);
      continue;
    }
    let decls = node.nodes;
    const selectors = [];
    for (const s of node.selectors) {
      if (s === '*' || s === '*::before' || s === '*::after' || s === 'html') continue;
      if (s === 'body') {
        // Page-level rules become scope-level rules; margin and the 100vh minimum belong to <body>, not to a section.
        decls = decls.filter((d) => d.type !== 'decl' || (d.prop !== 'margin' && d.prop !== 'min-block-size'));
        selectors.push(where);
      } else if (s.startsWith('.hd-')) {
        // In the brand's own layers a component class always beats these base rules; flattened, specificity decides, so
        // the leading class goes into :where() to keep the rule below every component class.
        selectors.push(s.replace(/^(\.[\w-]+)/, ':where($1)'));
      } else selectors.push(`${where} ${s}`);
    }
    if (selectors.length) out.push({ ...node, selectors, nodes: decls });
  }
  return out;
}

/** CSS-in-JS for Tailwind: one object per top-level node, so the source order is kept exactly. */
function toObjects(nodes) {
  const body = (children) => {
    const out = {};
    const put = (key, value) => {
      if (!(key in out)) out[key] = value;
      else if (Array.isArray(out[key]) && typeof value === 'string') out[key].push(value);
      else if (typeof out[key] === 'string' && typeof value === 'string') out[key] = [out[key], value];
      else Object.assign(out[key], value);
    };
    for (const child of children) {
      if (child.type === 'decl') put(child.prop, child.important ? `${child.value} !important` : child.value);
      else if (child.type === 'rule') put(child.selectors.join(', '), body(child.nodes));
      else put(`@${child.name}${child.params ? ` ${child.params}` : ''}`, child.nodes ? body(child.nodes) : true);
    }
    return out;
  };
  return nodes.map((node) => body([node]));
}

const cache = new Map();

/** The three groups of styles the plugin adds, for a given scope class. */
function styles(scope) {
  if (!cache.has(scope)) {
    const read = (file) => parse(readFileSync(join(cssDir, file), 'utf8'));
    const components = unwrapLayers(read('components.css'));
    const base = unwrapLayers(read('base.css'));
    cache.set(scope, {
      base: toObjects(scopeBase(base['hd-base'] || [], scope)),
      components: toObjects(components['hd-components'] || []),
      utilities: toObjects(components['hd-utilities'] || []),
    });
  }
  return cache.get(scope);
}

/**
 * @param {{ scope?: string }} [options] `scope`: the class that turns the brand base styles on for a subtree
 *   (default `hd-scope`).
 */
function createLayers(options = {}) {
  const scope = options.scope === undefined ? 'hd-scope' : options.scope;
  if (typeof scope !== 'string' || !/^[a-zA-Z_][\w-]*$/.test(scope))
    throw new TypeError(`scope must be a class name, got ${String(scope)}`);
  return function hexadataBrandLayers({ addBase, addComponents, addUtilities }) {
    const s = styles(scope);
    addBase(s.base);
    addComponents(s.components);
    addUtilities(s.utilities);
  };
}

const plugin = createLayers();
Object.defineProperty(plugin, 'createLayers', { value: createLayers, enumerable: false });
module.exports = plugin;
