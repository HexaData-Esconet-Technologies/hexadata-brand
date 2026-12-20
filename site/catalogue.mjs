// One source for every component example: rendered live on the Components page AND shown as copyable code,
// so the documentation can never drift from the markup. Strings are authored here (trusted); they are never user input.
// The graphics example is drawn by the BUILT package (run `npm run build` first), in currentColor so it follows the theme.
import { paint, rackStack, scaleEdge, spanLabel, unitFor } from '../dist/graphics/index.js';

const ink = paint('current');
const rackExample = `<div class="hd-cluster">${scaleEdge({ height: 4 * unitFor(360), unit: unitFor(360), paint: ink, numbers: true })}${rackStack({ width: 360, units: [2, 1, 1], paint: ink, lit: [1] })}</div>
<p class="hd-help">${spanLabel(4)}</p>`;

export const CATALOGUE = [
  {
    id: 'button',
    name: 'Button',
    description: 'Primary, secondary, ghost and danger, in three sizes. Targets are at least 44 px (32 px for small).',
    a11y: 'Use a real <button> for actions and <a> for navigation. Hover moves to the accent colours, never to grey, and only on devices that hover. A primary button lights a small lamp on hover and keyboard focus. A disabled button is an outline, not a dimmed fill. Focus ring is always visible.',
    html: `<div class="hd-cluster">
  <button class="hd-btn">Get started</button>
  <button class="hd-btn hd-btn--secondary">Secondary</button>
  <button class="hd-btn hd-btn--ghost">Ghost</button>
  <button class="hd-btn hd-btn--danger">Delete</button>
  <button class="hd-btn" disabled>Disabled</button>
</div>
<div class="hd-cluster">
  <button class="hd-btn hd-btn--sm">Small</button>
  <button class="hd-btn">Medium</button>
  <button class="hd-btn hd-btn--lg">Large</button>
</div>`,
    react: `<Button>Get started</Button>
<Button variant="secondary" size="sm">Secondary</Button>
<ButtonLink href="/docs" variant="ghost">Docs</ButtonLink>`,
  },
  {
    id: 'fields',
    name: 'Form fields',
    description: 'Label, input, help and error text wired together. Errors use a bar plus the message, never colour alone.',
    a11y: 'Connect help and error text with aria-describedby and set aria-invalid. The React TextField does this for you.',
    html: `<div class="hd-stack">
  <div class="hd-field">
    <label class="hd-label" for="f-email">Work email</label>
    <input class="hd-input" id="f-email" type="email" placeholder="you@example.com" aria-describedby="f-email-help">
    <p class="hd-help" id="f-email-help">We only use it to reply to you.</p>
  </div>
  <div class="hd-field">
    <label class="hd-label" for="f-name">Name</label>
    <input class="hd-input" id="f-name" aria-invalid="true" aria-describedby="f-name-err">
    <p class="hd-error" id="f-name-err">Enter your name.</p>
  </div>
  <label class="hd-choice"><input class="hd-check" type="checkbox"> Send me product updates</label>
  <label class="hd-choice"><input class="hd-switch" type="checkbox" role="switch"> Dark mode</label>
</div>`,
    react: `<TextField label="Work email" help="We only use it to reply to you." type="email" />
<TextField label="Name" error="Enter your name." />
<TextAreaField label="Message" rows={5} />
<SelectField label="City" placeholder="Select…"><option>Delhi</option></SelectField>`,
  },
  {
    id: 'card',
    name: 'Card',
    description: 'A surface with a subtle hairline border. The alternate card uses the secondary surface.',
    a11y: 'Separate dark surfaces with the grey border, never by colour alone. Links inside the alternate card switch to the strong text colour automatically.',
    html: `<div class="hd-grid">
  <div class="hd-card"><h3>Custom servers</h3><p>Engineered to your workload.</p><a class="hd-link" href="#">Learn more</a></div>
  <div class="hd-card hd-card--alt"><h3>GPU systems</h3><p>High-density, liquid-cooled.</p><a href="#">Learn more</a></div>
</div>`,
    react: `<Card><h3>Custom servers</h3></Card>
<Card alt interactive>…</Card>`,
  },
  {
    id: 'section-head',
    name: 'Section head and link cards',
    description:
      'A section heading block (eyebrow, h2, lead) over a grid of whole-card links that are pulled out on hover and focus, with a "see all" link.',
    a11y: 'The whole card is one link, so its text is the link name. Say "opens in a new tab" in the text of an external card. The pull stops under prefers-reduced-motion.',
    html: `<div class="hd-section-head">
  <p class="hd-eyebrow">Workloads</p>
  <h2>Built for your workload</h2>
  <p class="hd-lead">Servers engineered for AI, HPC and storage.</p>
</div>
<div class="hd-grid">
  <a class="hd-card hd-card--interactive hd-link-card" href="#section-head"><h3>AI training</h3><p>Dense GPU nodes.</p><span class="hd-card-cta">Explore<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
  <a class="hd-card hd-card--interactive hd-link-card hd-link-card--horizontal" href="#section-head">Storage arrays</a>
</div>
<a class="hd-link hd-see-all" href="#section-head">See all systems<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`,
    react: `<SectionHead kicker="Workloads" title="Built for your workload" lead="…" id="workloads-h" />
<LinkCard href="/ai" as={Link}><h3>AI training</h3><CardCta>Explore</CardCta></LinkCard>
<SeeAllLink href="/systems" as={Link}>See all systems</SeeAllLink>
<Icon name="arrow-right" />  {/* ICON_NAMES lists the 17 UI glyphs */}`,
  },
  {
    id: 'page-hero',
    name: 'Page hero and CTA band',
    description:
      'The page hero (eyebrow, h1, lead, actions, chips; two columns with an aside) and the centred closing call to action. Both sit on the band surfaces.',
    a11y: 'One h1 per page, in the hero. The CTA band is a section labelled by its heading. Decoration passed in the slot must be aria-hidden.',
    html: `<section class="hd-surface-alt hd-band hd-section hd-page-hero">
  <div class="hd-container">
    <p class="hd-eyebrow">Products</p>
    <h1 class="hd-page-hero__title">GPU servers</h1>
    <p class="hd-lead">Liquid-cooled systems for training and inference.</p>
    <div class="hd-page-hero__actions"><a class="hd-btn" href="#page-hero">Talk to an engineer</a><a class="hd-btn hd-btn--secondary" href="#page-hero">Browse systems</a></div>
    <ul class="hd-cluster hd-page-hero__chips"><li class="hd-badge">8 GPUs</li><li class="hd-badge">Liquid</li></ul>
  </div>
</section>
<section class="hd-section hd-surface-alt hd-band-cta hd-cta-band" aria-labelledby="demo-cta-h">
  <div class="hd-container">
    <h2 class="hd-cta-band__title" id="demo-cta-h">Ready when you are</h2>
    <p class="hd-lead hd-cta-band__lead">Tell us the workload; we size the system.</p>
    <div class="hd-cluster hd-cta-band__actions"><a class="hd-btn" href="#page-hero">Contact sales</a></div>
  </div>
</section>`,
    react: `<PageHero eyebrow="Products" title="GPU servers" lead="…" chips={['8 GPUs', 'Liquid']} actions={…} decoration={<MyTexture aria-hidden />} />
<CtaBand id="cta-h" title="Ready when you are" lead="…" actions={<ButtonLink href="/contact">Contact sales</ButtonLink>} />`,
  },
  {
    id: 'band',
    name: 'Bands and plate',
    description:
      'A band re-declares the roles so every component works on it: deep blue with white text in light mode, the midnight alternate surface in dark. The call-to-action band is deep blue in light and vivid cerulean with obsidian text in dark. The plate frames pictures that come on a white background, the same in both themes.',
    a11y: 'White on deep blue is 5.54:1 and obsidian on cerulean 5.83:1. Never grey, midnight or cyan text on a band. Keep one band in a row and let reading sections sit on the plain ground.',
    html: `<section class="hd-surface-alt hd-band site-demo-band">
  <h3>Engineered in India</h3>
  <p>Hairlines and card edges are white on the band.</p>
  <div class="hd-cluster"><a class="hd-btn" href="#">Talk to us</a><a class="hd-btn hd-btn--secondary" href="#">Specs</a></div>
</section>
<section class="hd-band-cta site-demo-band">
  <h3>Ready when you are</h3>
  <div class="hd-cluster"><a class="hd-btn" href="#">Get a quote</a><a class="hd-btn hd-btn--secondary" href="#">Call us</a></div>
</section>
<div class="hd-plate site-demo-plate"><span class="hd-sr-only">A product photo on a white background goes here.</span></div>`,
    react: null,
  },
  {
    id: 'alert',
    name: 'Alert',
    description: 'Status uses solid fills with Obsidian text, the only way every status colour keeps 4.5:1 in both themes.',
    a11y: 'Danger and warning use role="alert"; others role="status". Never rely on colour alone: write the status in the text.',
    html: `<div class="hd-stack">
  <div class="hd-alert hd-alert--success" role="status"><strong>Saved.</strong> Your changes are live.</div>
  <div class="hd-alert hd-alert--warning" role="alert"><strong>Heads up.</strong> Maintenance starts at 02:00.</div>
  <div class="hd-alert hd-alert--danger" role="alert"><strong>Error.</strong> The payment failed.</div>
  <div class="hd-alert hd-alert--accent" role="status">New: liquid-cooled GPU racks.</div>
  <div class="hd-alert" role="status">Neutral information.</div>
</div>`,
    react: `<Alert tone="success"><strong>Saved.</strong> Your changes are live.</Alert>`,
  },
  {
    id: 'badge',
    name: 'Badge',
    description: 'Compact square-cornered tags. Status badges are solid fills with Obsidian text.',
    a11y: 'Put the meaning in the text ("Active"), not only in the colour.',
    html: `<div class="hd-cluster">
  <span class="hd-badge">Neutral</span>
  <span class="hd-badge hd-badge--accent">New</span>
  <span class="hd-badge hd-badge--success">Active</span>
  <span class="hd-badge hd-badge--warning">Pending</span>
  <span class="hd-badge hd-badge--danger">Failed</span>
</div>`,
    react: `<Badge tone="success">Active</Badge>`,
  },
  {
    id: 'table',
    name: 'Table',
    description: 'Tabular numbers, strong header rule, subtle row rules, scrolls horizontally on small screens.',
    a11y: 'Use <caption>, <th scope> and keep the wrapper focusable only if it scrolls.',
    html: `<div class="hd-table-wrap">
  <table class="hd-table">
    <caption>GPU systems</caption>
    <thead><tr><th scope="col">Model</th><th scope="col">GPUs</th><th scope="col">Cooling</th></tr></thead>
    <tbody>
      <tr><th scope="row">HX-8</th><td>8</td><td>Liquid</td></tr>
      <tr><th scope="row">HX-4</th><td>4</td><td>Air</td></tr>
    </tbody>
  </table>
</div>`,
    react: null,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    description: 'Selected tab gets an accent underline and bold weight, so it never depends on colour alone.',
    a11y: 'Needs the ARIA tabs pattern: role="tablist", role="tab" with aria-selected and aria-controls, role="tabpanel", arrow-key navigation. The React Tabs does all of it.',
    html: `<div role="tablist" class="hd-tabs" aria-label="Product views">
  <button role="tab" aria-selected="true" id="t1" aria-controls="p1">Overview</button>
  <button role="tab" aria-selected="false" id="t2" aria-controls="p2" tabindex="-1">Specs</button>
  <button role="tab" aria-selected="false" id="t3" aria-controls="p3" tabindex="-1">Support</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1" class="hd-tab-panel"><p>Overview content.</p></div>`,
    react: `<Tabs label="Product views" tabs={[{ id: 'o', label: 'Overview', panel: <Overview /> }, …]} />`,
  },
  {
    id: 'dialog',
    name: 'Dialog',
    description: 'Built on the native <dialog>: focus trapping, Esc to close and the backdrop come from the browser.',
    a11y: 'Give it a heading and label (aria-labelledby). Return focus to the opener on close (the browser does this for showModal()).',
    html: `<button class="hd-btn hd-btn--secondary" data-open-dialog="demo-dialog">Open dialog</button>
<dialog class="hd-dialog" id="demo-dialog" aria-labelledby="demo-dialog-title">
  <h3 id="demo-dialog-title">Confirm</h3>
  <p>This action cannot be undone.</p>
  <form method="dialog" class="hd-cluster"><button class="hd-btn hd-btn--danger" value="ok">Delete</button><button class="hd-btn hd-btn--secondary" value="cancel">Cancel</button></form>
</dialog>`,
    react: `<Dialog open={open} onClose={() => setOpen(false)} labelledBy="confirm-h">…</Dialog>`,
  },
  {
    id: 'navigation',
    name: 'Breadcrumb & pagination',
    description: 'Breadcrumbs mark the current page with aria-current; pagination reuses small buttons.',
    a11y: 'Wrap in <nav> with an aria-label. aria-current="page" is also what styles the current item.',
    html: `<nav class="hd-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="#">Home</a></li><li><a href="#">Products</a></li><li aria-current="page">HX-8</li></ol></nav>
<nav aria-label="Pagination"><ul class="hd-pagination">
  <li><a class="hd-btn hd-btn--secondary hd-btn--sm" href="#">Previous</a></li>
  <li><a class="hd-btn hd-btn--secondary hd-btn--sm" href="#">1</a></li>
  <li><a class="hd-btn hd-btn--sm" href="#" aria-current="page">2</a></li>
  <li><a class="hd-btn hd-btn--secondary hd-btn--sm" href="#">Next</a></li>
</ul></nav>`,
    react: null,
  },
  {
    id: 'feedback',
    name: 'Spinner, skeleton, tooltip',
    description: 'Loading and hint patterns. Animations stop under prefers-reduced-motion.',
    a11y: 'A standalone spinner needs a text label (decorative only inside a labelled button). Skeletons are aria-hidden: put aria-busy and a LoadingStatus on the region. The tooltip is dismissible with Esc and stays while hovered or focused (WCAG 1.4.13).',
    html: `<div class="hd-cluster">
  <span class="hd-spinner" role="status"><span class="hd-sr-only">Loading</span></span>
  <div class="hd-skeleton site-skel" aria-hidden="true"></div>
  <div class="hd-skeleton-text site-skel" aria-hidden="true"><div class="hd-skeleton"></div><div class="hd-skeleton"></div></div>
  <hexa-tooltip text="Opens the documentation"><a class="hd-btn hd-btn--ghost" href="#">Hover or focus me</a></hexa-tooltip>
</div>`,
    react: `<Spinner label="Loading" />
<SkeletonText lines={3} />  <LoadingStatus label="Loading…" />`,
  },
  {
    id: 'identity',
    name: 'Avatar, code, tagline',
    description: 'Identity helpers: avatar initials, code blocks in JetBrains Mono, and the brand taglines.',
    a11y: 'Give avatars an accessible name (aria-label) when they carry meaning.',
    html: `<div class="hd-cluster"><span class="hd-avatar" aria-label="Atri Ganguly">AG</span><hexa-tagline variant="primary"></hexa-tagline></div>
<pre class="hd-code"><code>npm install @hexadata/brand</code></pre>`,
    react: `<HexaTagline variant="secondary" />`,
  },
  {
    id: 'layout',
    name: 'Layout primitives',
    description: 'Container, stack, cluster, grid, section and hero: composition without custom CSS.',
    a11y: 'These are layout only; use real landmarks (header, nav, main, footer) around them.',
    html: `<div class="hd-container hd-stack">
  <p class="hd-eyebrow">Eyebrow</p>
  <h3>Stack of content</h3>
  <div class="hd-grid"><div class="hd-card">One</div><div class="hd-card">Two</div><div class="hd-card">Three</div></div>
</div>`,
    react: `<Container><Stack>…</Stack></Container>`,
  },
  {
    id: 'graphics',
    name: 'Graphics: drawn to scale',
    description:
      'Rack rails, faceplates, backgrounds, dimension marks, readouts and block diagrams as SVG strings from @hexadata/brand/graphics, drawn to EIA-310 dimensions. Example: scaleEdge beside rackStack with one panel lit, and spanLabel(4).',
    a11y: 'The drawings are decorative (aria-hidden). Put the facts they show in text as well. Status lights are off unless a panel is hovered, focused or selected.',
    html: rackExample,
  },
];
