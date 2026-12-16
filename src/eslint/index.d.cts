declare namespace config {
  interface RestrictedSyntax {
    readonly selector: string;
    readonly message: string;
  }
  interface BrandRules {
    readonly 'no-restricted-syntax': readonly ['error', ...RestrictedSyntax[]];
  }
  interface FlatConfig {
    readonly name: string;
    readonly files: string[];
    readonly rules: BrandRules;
  }
}

/** The brand lint rules: an eslintrc fragment (`{ rules }`) that also carries a flat config and the raw selectors. */
declare const config: {
  readonly rules: config.BrandRules;
  /** Flat config: spread it into eslint.config.js. */
  readonly flat: readonly config.FlatConfig[];
  /** The `no-restricted-syntax` entries, to merge with your own. */
  readonly selectors: readonly config.RestrictedSyntax[];
};

export = config;
