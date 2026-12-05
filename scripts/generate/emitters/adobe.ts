import type { Ctx, Tokens } from '../types.ts';

/** adobe/sync-payload.json: what the Adobe Express brand and the colour export need. The runbook is adobe/README.md. */
export function emit(t: Tokens, { write, kebab, HEADER }: Ctx): void {
  const payload = {
    $generated: HEADER,
    version: t.version,
    revision: t.revision,
    colors: Object.fromEntries(Object.entries(t.palette).map(([k, v]) => [kebab(k), v.toUpperCase()])),
    fonts: Object.fromEntries(Object.entries(t.fonts).map(([k, f]) => [k, { family: f.family, weights: f.weights }])),
    logos: t.logo.map((v) => ({ id: v.id, sha256: v.sha256 })),
    descriptor: t.descriptor,
    taglines: t.taglines,
  };
  write('adobe/sync-payload.json', `${JSON.stringify(payload, null, 2)}\n`);
}
