import { defineHexaElements, startHexaLive } from './index.js';

/**
 * Side-effect entry for plain HTML: loading this file registers every <hexa-*> element and starts the live brand update.
 * Opt out of the (signed, silent-on-failure) update with <script src="auto.js" data-hd-live="off"> or <html data-hd-live="off">.
 * Module scripts and bundlers have no document.currentScript, so there any <script data-hd-live="off"> on the page opts out.
 */
defineHexaElements();
const script = typeof document === 'undefined' ? null : (document.currentScript as HTMLScriptElement | null);
const off =
  typeof document !== 'undefined' &&
  (document.documentElement.dataset['hdLive'] === 'off' ||
    (script ? script.dataset['hdLive'] === 'off' : document.querySelector('script[data-hd-live="off"]') !== null));
if (typeof document !== 'undefined' && !off) startHexaLive();
