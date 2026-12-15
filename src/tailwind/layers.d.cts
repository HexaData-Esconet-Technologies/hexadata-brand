declare namespace layers {
  interface HexaLayersOptions {
    /** The class that turns the brand base styles on for a subtree. Default `hd-scope`. */
    scope?: string;
  }
  /** CSS-in-JS, one object per rule or at-rule, in source order. */
  type CssInJs = Record<string, unknown>;
  /** The part of Tailwind v3's plugin API the plugin uses. */
  interface PluginApi {
    addBase(styles: CssInJs[]): void;
    addComponents(styles: CssInJs[]): void;
    addUtilities(styles: CssInJs[]): void;
  }
  type HexaLayersPlugin = (api: PluginApi) => void;
}

/** Tailwind v3 plugin: the brand base (scoped), components and utilities in Tailwind's own layers. */
declare const layers: layers.HexaLayersPlugin & {
  /** The same plugin with another scope class. */
  readonly createLayers: (options?: layers.HexaLayersOptions) => layers.HexaLayersPlugin;
};

export = layers;
