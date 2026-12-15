declare namespace preset {
  interface HexaPresetOptions {
    /** true: add brand colours alongside Tailwind's defaults. Default (false): replace the palette. */
    extend?: boolean;
    /**
     * Put everything under this prefix (lower-case letters and digits) and leave Tailwind's own names alone:
     * `createPreset({ prefix: 'hd' })` gives bg-hd-bg, font-hd-display, text-hd-lg (with its line height), rounded-hd-md,
     * shadow-hd-2, duration-hd-fast, ease-hd-standard and z-hd-modal. Takes precedence over `extend`.
     */
    prefix?: string;
  }
  interface HexaTailwindPreset {
    theme: {
      colors?: Record<string, unknown>;
      extend: Record<string, unknown>;
    };
  }
}

declare const preset: preset.HexaTailwindPreset & {
  readonly createPreset: (options?: preset.HexaPresetOptions) => preset.HexaTailwindPreset;
};

export = preset;
