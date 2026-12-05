/* GENERATED FILE: DO NOT EDIT. Source: brand/ (run `npm run generate`). */
import { BRAND_ORIGIN } from './logo.js';
import type { TrustedKey } from './remote.js';

/** Public keys the signed live-update manifest must verify against (brand/keys.json). Empty = live updates are off. */
export const TRUSTED_KEYS: readonly TrustedKey[] = [
  { kid: "2026-11", publicKey: "Eemn1ZdkEnfHLjVZp5ehYBLunkV-J-sZe2uI5DNRBbY" },
  { kid: "2026-12", publicKey: "7btl8jETUr7UXuAfKFbM_h3wB1YL55JgCrsjCQk1-eo" },
];

/** The signed manifest published by the evergreen hosted channel. */
export const DEFAULT_MANIFEST_URL = `${BRAND_ORIGIN}/v2/manifest.json`;
