import { useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  Button,
  CardCta,
  Dialog,
  HexaProvider,
  HexaTagline,
  LinkCard,
  SectionHead,
  Tabs,
  ThemeToggle,
  type ThemeName,
} from '@hexadata/brand/react';

declare const __KEY__: string;
declare global {
  interface Window {
    __issues: unknown[];
    __rendered: boolean;
    __recoverable: string[];
    __themes: ThemeName[];
    __events: string[];
    __closes: number;
  }
}

window.__issues = [];
const mode = new URLSearchParams(location.search).get('mode');
const remote =
  mode === 'remote'
    ? { url: 'https://brand.example.com/manifest.json', keys: [{ kid: 'e2e', publicKey: __KEY__ }], timeoutMs: 3000 }
    : undefined;

/** The interactive UI primitives, server-rendered then hydrated (mode=ui), so hydration mismatches surface as errors. */
function Ui() {
  const [open, setOpen] = useState(false);
  return (
    <main className="hd-container hd-stack">
      <SectionHead kicker="Kicker" title="Section" lead="Lead text." id="sh" />
      <ThemeToggle appearance="icon" label="Dark mode" id="tt" onThemeChange={(t) => window.__themes.push(t)} />
      <Tabs
        label="Views"
        tabs={[
          { id: 'a', label: 'One', panel: <p>Panel one</p> },
          { id: 'b', label: 'Two', panel: <p>Panel two</p> },
          { id: 'c', label: 'Three', panel: <p>Panel three</p> },
        ]}
      />
      <Button id="open" onClick={() => setOpen(true)}>
        Open
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          window.__closes += 1;
          setOpen(false);
        }}
        labelledBy="dt"
      >
        <h2 id="dt">Title</h2>
        <Button id="close" onClick={() => setOpen(false)}>
          Close
        </Button>
      </Dialog>
      <div className="hd-grid">
        <LinkCard href="#card" id="lc">
          <h3>Card</h3>
          <CardCta>More</CardCta>
        </LinkCard>
      </div>
    </main>
  );
}

const root = document.getElementById('root')!;
if (mode === 'ui') {
  Object.assign(window, { __recoverable: [], __themes: [], __events: [], __closes: 0 });
  document.addEventListener('hexa-theme-change', (e) => window.__events.push((e as CustomEvent<{ theme: string }>).detail.theme));
  root.innerHTML = renderToString(<Ui />);
  hydrateRoot(root, <Ui />, { onRecoverableError: (e) => window.__recoverable.push(String(e)) });
} else {
  createRoot(root).render(
    <HexaProvider live={false} {...(remote ? { remote } : {})} onIssue={(i: unknown) => window.__issues.push(i)}>
      <HexaTagline id="tag" />
    </HexaProvider>,
  );
}
window.__rendered = true;
