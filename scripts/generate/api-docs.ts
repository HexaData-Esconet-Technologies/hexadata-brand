/**
 * docs/API.md: every public export of the package entry points and every custom element, read from the source with the
 * TypeScript compiler, so the reference cannot drift from the code.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const ENTRIES = [
  ['@hexadata/brand', 'src/core/index.ts'],
  ['@hexadata/brand/react', 'src/react/index.ts'],
  ['@hexadata/brand/native', 'src/native/index.tsx'],
  ['@hexadata/brand/elements', 'src/elements/index.ts'],
  ['@hexadata/brand/graphics', 'src/graphics/index.ts'],
] as const;

const kindOf = (symbol: ts.Symbol): string => {
  const f = symbol.flags;
  if (f & ts.SymbolFlags.Class) return 'class';
  if (f & ts.SymbolFlags.Function) return 'function';
  if (f & ts.SymbolFlags.Interface) return 'interface';
  if (f & ts.SymbolFlags.TypeAlias) return 'type';
  if (f & ts.SymbolFlags.Variable) return 'constant';
  return 'export';
};

const firstSentence = (text: string): string => {
  const line = text.replace(/\s+/g, ' ').trim();
  const end = line.search(/\.(\s|$)/);
  return (end < 0 ? line : line.slice(0, end + 1)).replace(/[\\|]/g, '\\$&').replace(/</g, '&lt;');
};

export function emitApiDocs(root: string, header: string, write: (rel: string, content: string) => void): void {
  const files = ENTRIES.map(([, file]) => join(root, file));
  const program = ts.createProgram(files, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
  });
  const checker = program.getTypeChecker();

  const sections = ENTRIES.map(([name, file]) => {
    const source = program.getSourceFile(join(root, file).replace(/\\/g, '/'));
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    if (!moduleSymbol) throw new Error(`api-docs: cannot read ${file}`);
    const rows = checker
      .getExportsOfModule(moduleSymbol)
      .map((exported) => {
        const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
        const doc = firstSentence(ts.displayPartsToString(target.getDocumentationComment(checker)));
        return `| \`${exported.getName()}\` | ${kindOf(target)} | ${doc} |`;
      })
      .sort();
    return `## \`${name}\`\n\n| Export | Kind | Notes |\n| --- | --- | --- |\n${rows.join('\n')}\n`;
  });

  const elements = [...readFileSync(join(root, 'src/elements/index.ts'), 'utf8').matchAll(/\['(hexa-[a-z-]+)', (\w+)\]/g)];
  if (!elements.length) throw new Error('api-docs: no custom elements found');

  write(
    'docs/API.md',
    `<!-- ${header} -->

# API reference

Every public export, read from the source. Usage is shown in the [README](../README.md).

## Custom elements

| Tag | Class |
| --- | --- |
${elements.map((m) => `| \`<${m[1]}>\` | \`${m[2]}\` |`).join('\n')}

The theme toggle element fires a \`hexa-theme-change\` event when the theme changes.

${sections.join('\n')}
## Tooling

| Import or command | Kind | Notes |
| --- | --- | --- |
| \`@hexadata/brand/tailwind\` → \`createPreset({ extend?, prefix? })\` | function | Tailwind v3 preset; \`prefix: 'hd'\` puts every group under one prefix and pairs each type size with a line height. |
| \`@hexadata/brand/tailwind/layers\` | Tailwind v3 plugin | The brand CSS in Tailwind's layers, base styles scoped under \`:where(.hd-scope)\`; \`.createLayers({ scope })\` for another class. |
| \`@hexadata/brand/eslint\` | ESLint config | An eslintrc fragment (\`rules\`); \`.flat\` is the flat config and \`.selectors\` the \`no-restricted-syntax\` entries. |
| \`hexadata-brand-check-css <files or folders>\` | command | Checks stylesheets for raw colours, off-scale font sizes and line heights, gradients and opacity; \`/* hd-allow: reason */\` allows a line. Exit 0, 1 or 2. |
`,
  );
}
