/** Types for check-docs.mjs. */
export const OLD_KIT_ALLOWED: string[];
export const LEGAL_DOCS: string[];
export const MAX_AGE_DAYS: number;
export function orphans(): string[];
export function staleKitMentions(): string[];
export function citationProblems(): string[];
export function reviewProblems(today?: Date): string[];
