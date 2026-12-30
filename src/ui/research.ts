import { esc } from './format';

/**
 * The Research tab: where the physics comes from. Plain data plus one view function, so adding a source
 * is one entry in TOPICS. docs/validation.md holds the full comparisons; a test keeps the two lists in step.
 */

const REPO = 'https://github.com/MatMath/will-anchor-hold';
const file = (path: string): string => `${REPO}/blob/main/${path}`;

/** How a source is used: its data or formula is in the model, the model was compared with it, or context only. */
type Use = 'model' | 'check' | 'background';

export interface Source {
  title: string;
  url: string;
  by: string;
  use: Use;
  /** What was taken from it, or how the app compares. */
  note: string;
}

interface Topic {
  title: string;
  intro: string;
  sources: Source[];
}

const USE_LABEL: Record<Use, string> = { model: 'In the model', check: 'Compared with', background: 'Background' };

/** The app's own engine: part, what it does, source file. */
const ENGINE: ReadonlyArray<readonly [string, string, string]> = [
  ['Chain catenary', 'Shape and tension of the chain, on the seabed or fully lifted', 'src/physics/mooring/catenary.ts'],
  ['Boat equilibrium', 'Position and heading where chain, lines and wind balance', 'src/physics/mooring/equilibrium.ts'],
  ['Wind force', 'Drag on the boat for any wind angle', 'src/physics/environment/wind.ts'],
  ['Wave loads', 'Wave drift force and bow motion', 'src/physics/environment/waveLoads.ts'],
  ['Surge in waves', 'Time simulation of the boat riding the waves', 'src/physics/dynamics/surge.ts'],
  ['Fishtailing', 'Load at the ends of the swing at anchor', 'src/physics/dynamics/fishtail.ts'],
  ['Chain data', 'DIN 766 weights and breaking loads', 'src/physics/materials/chain.ts'],
  ['Rope data', 'Breaking loads and stretch curves', 'src/physics/materials/rope.ts'],
  ['Anchor holding', 'Holding ratios and loss when the chain pulls upward', 'src/physics/materials/anchor.ts'],
];

export const TOPICS: readonly Topic[] = [
  {
    title: 'Chain catenary',
    intro: 'The equations for a stretchy chain hanging from the bow and lying partly on the seabed.',
    sources: [
      { title: 'Cable Structures', url: 'https://openlibrary.org/works/OL4125586W', by: 'H. Max Irvine, MIT Press, 1981 (book)', use: 'model', note: 'The elastic catenary form the engine solves.' },
      { title: 'MoorPy', url: 'https://moorpy.readthedocs.io/', by: 'NREL, open-source mooring solver', use: 'check', note: 'Same tensions on 21 test cases, to 1 part in 10 billion.' },
      { title: 'MoorDyn catenary routine', url: 'https://moordyn.readthedocs.io/en/latest/doxygen/html/_q_slines_8hpp.html', by: 'MoorDyn documentation', use: 'background', note: 'The same family of catenary routine, with seabed contact. MoorDyn also models a moving chain, which this app does not.' },
      { title: 'Catenary & Scope in Anchor Rode', url: 'https://petersmith.net.nz/boat-anchors/catenary.php', by: 'Peter Smith', use: 'check', note: 'Scope needed at 7 ft depth: 7.5:1 in the article, 7.51:1 in the app.' },
      { title: 'Scope vs catenary', url: 'https://kb.rocna.com/kb/Scope_vs_catenary', by: 'Rocna Knowledge Base', use: 'check', note: 'Its 20 and 50 knot chain simulations behave the same way in the app.' },
    ],
  },
  {
    title: 'Chain and rope data',
    intro: 'Weight, strength and stretch.',
    sources: [
      { title: 'Chain DIN 766A datasheet', url: 'https://www.certex.dk/en_GB/download/productpage/39537', by: 'Certex Danmark (PDF)', use: 'model', note: 'Weights and breaking loads for Grade 30 chain.' },
      { title: 'Chain cross-section, DNV-OS-E302 stiffness', url: 'https://sima.sintef.no/docs/latest/riflex/sima/context/ChainCrossSection.html', by: 'SINTEF, SIMA documentation', use: 'check', note: 'Chain stiffness formula. The app is within 1.4% for 10 mm chain.' },
      { title: '8 mm short link chain, DIN 766', url: 'https://www.gsproducts.co.uk/8mm-galvanised-steel-short-link-chain/', by: 'GS Products', use: 'check', note: 'Breaking load 3,000 kg, 1.4 kg/m. The app uses 31.4 kN and 1.35 kg/m.' },
      { title: '12 mm short link chain, DIN 766', url: 'https://www.gsproducts.co.uk/12mm-galvanised-steel-short-link-chain/', by: 'GS Products', use: 'check', note: 'Breaking load 7,000 kg, 3.4 kg/m. The app uses 68.6 kN and 3.1 kg/m.' },
      { title: 'Pro-Set 3-strand nylon', url: 'https://www.samsonrope.com/mooring/pro-set-3', by: 'Samson Rope', use: 'check', note: 'Stretch of 5.5 / 10 / 12.1% at 10 / 20 / 30% load. The app uses 5 / 9 / 13%.' },
      { title: '3-strand nylon, 14 mm', url: 'https://www.shopusa.marlowropes.com/en-us/3str-nylon-14mm-white-100mr-cc0075', by: 'Marlow Ropes', use: 'check', note: 'About 20% stretch at half the breaking load. The app uses 19%.' },
    ],
  },
  {
    title: 'Anchor holding',
    intro: 'How much holding is lost when the chain pulls the anchor upward. The app sits between the offshore figures and its older, harsher rule of thumb.',
    sources: [
      { title: 'Anchor Tests, Puget Sound', url: 'https://www.ussailing.org/wp-content/uploads/2018/04/anchor-study.pdf', by: 'Doug Fryer, The Sailing Foundation, 1995 (PDF)', use: 'model', note: 'About 80% of the holding at 5:1 scope compared with 10:1. This sets the slope of the loss curve.' },
      { title: 'Vertical Loads on Drag Embedment Anchors', url: 'https://web.archive.org/web/20231130015846/https://stewart-usa.com/wp-content/uploads/2018/10/OTC-7491-Vertical-Loads-on-Drag-Embedment-Anchors-1994.pdf', by: 'Fulton & Stewart, OTC 7491, 1994 (archived PDF)', use: 'model', note: 'Quotes the US Navy practice of allowing up to 3° of pull with no loss.' },
      { title: 'Offshore Anchor Data for Floating Wind Turbines', url: 'https://www.osti.gov/servlets/purl/1178273', by: 'American Bureau of Shipping, 2013 (PDF)', use: 'check', note: 'Table 6.2, adapted from API RP 2SK: 95% left at 10°, 81% at 20°. For large offshore anchors, so an upper bound; the app uses 78% and 46%.' },
      { title: 'Independent Anchor Performance Testing', url: 'https://petersmith.net.nz/boat-anchors/independent-performance-testing.php', by: 'Peter Smith, compiling published tests', use: 'background', note: 'Shows how widely results spread between anchors and between pulls.' },
      { title: 'Independent testing: West Marine 2006', url: 'https://kb.rocna.com/kb/Testing_data', by: 'Rocna Knowledge Base (an anchor maker)', use: 'background', note: 'Methods and results of the 2006 hard-sand tests.' },
      { title: 'Top Anchors Tested', url: 'https://boatingmag.com/top-anchors-tested/', by: 'Boating Magazine, 2015', use: 'background', note: 'Soft-mud tests in Chesapeake Bay, run by Fortress, an anchor maker.' },
    ],
  },
  {
    title: 'Wind loads and fishtailing',
    intro: 'Measured loads on real boats at anchor, used to check the wind force and the effect of swinging.',
    sources: [
      { title: 'Yawing and Anchor Holding', url: 'https://www.practical-sailor.com/sails-rigging-deckgear/yawing-and-anchor-holding/', by: 'Drew Frye, Practical Sailor', use: 'model', note: 'Swinging ±30° adds 30–60% to the load; the app gives 48%. This decided how side and front wind forces are blended.' },
      { title: 'Anchor Testing and Rode Loads', url: 'https://www.practical-sailor.com/sails-rigging-deckgear/anchor-testing-and-rode-loads/', by: 'Practical Sailor, 2012', use: 'check', note: 'Below 700 lb (3.1 kN) at 7:1 scope or more in up to 30 knots; the app gives 2.3 kN. The app does not reproduce the sharp peaks measured at 3:1.' },
      { title: 'Ground tackle loads', url: 'https://www.plaisance-pratique.com/IMG/pdf/30-17-Smith.pdf', by: 'Robert Smith, Anchors: Selection and Use (one-page PDF)', use: 'check', note: 'Measured 376 lb (1.7 kN) for a 42 ft sloop in 30 knots. The app gives 2.0 kN head to wind.' },
      { title: 'Anchor sizing, with the ABYC H-40 table', url: 'https://www.mantusmarine.com/?p=2539', by: 'Mantus Marine (an anchor maker)', use: 'check', note: '1,200 lb (5.3 kN) for a 40 ft boat in 30 knots. The app gives 4.8 kN with the wind on the beam.' },
      { title: 'Rode forces', url: 'http://alain.fraysse.free.fr/sail/rode/forces/forces.htm', by: 'Alain Fraysse', use: 'background', note: 'Finds the ABYC figures about three times higher than loads measured head to wind.' },
      { title: 'Yawing and swinging', url: 'http://alain.fraysse.free.fr/sail/rode/dynam/yawswing.htm', by: 'Alain Fraysse', use: 'background', note: 'Explains why boats fishtail, with a simulation spreadsheet. A possible basis for a future version.' },
      { title: 'The Science of Stern Anchoring', url: 'https://www.practical-sailor.com/sails-rigging-deckgear/the-science-of-stern-anchoring/', by: 'Drew Frye, Practical Sailor', use: 'background', note: 'Compares swing and loads when anchored by the bow and by the stern.' },
    ],
  },
  {
    title: 'Waves',
    intro: 'The steady push of the waves, and their typical period.',
    sources: [
      { title: 'Wave Drift Forces', url: 'https://wikiwaves.org/index.php/Wave_Drift_Forces', by: 'WikiWaves', use: 'model', note: 'The mean push of waves reflected by a wall, reduced in the app for the shallow draft of a hull.' },
      { title: 'Wave modelling', url: 'https://sima.sintef.no/docs/5.0/simo/modelling/environment/waves.html', by: 'SINTEF, SIMA documentation', use: 'model', note: 'Limits on wave period for a given height. The app uses the steep end, 3.6 × √Hs.' },
    ],
  },
];

const link = (url: string, text: string): string => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;

const sourceHtml = (s: Source): string => `
      <li class="source">
        <div class="source-head">${link(s.url, s.title)}<span class="use use-${s.use}">${USE_LABEL[s.use]}</span></div>
        <div class="source-by">${esc(s.by)}</div>
        <p>${esc(s.note)}</p>
      </li>`;

const topicHtml = (t: Topic): string => `
  <section class="card">
    <h2>${esc(t.title)}</h2>
    <p class="research-intro">${esc(t.intro)}</p>
    <ul class="sources">${t.sources.map(sourceHtml).join('')}
    </ul>
  </section>`;

export const researchHtml = (): string => `
  <section class="card">
    <h2>Physics engine</h2>
    <p class="research-intro">The calculations run in your browser, in an engine written for this app. ${link(`${REPO}/tree/main/src/physics`, 'Read the engine source code')} or go straight to one part:</p>
    <ul class="engine">${ENGINE.map(([name, what, path]) => `<li>${link(file(path), name)}<span>${esc(what)}</span></li>`).join('')}</ul>
    <p class="research-intro">See also the ${link(file('docs/validation.md'), 'full validation notes')}, with every comparison and its numbers, and ${link(file('docs/missing-features.md'), 'what the model leaves out')}.</p>
  </section>
${TOPICS.map(topicHtml).join('\n')}
  <section class="card">
    <h2>Values without a published source</h2>
    <p class="research-intro">These are typical values or estimates. Change them if you have better figures for your boat.</p>
    <ul class="plain">
      <li><strong>Anchor holding ratios</strong> for each anchor type and seabed are rough guides. Real tests vary by a factor of three or more.</li>
      <li><strong>Drag coefficients and windage areas</strong> are typical for yachts, estimated from the boat's dimensions.</li>
      <li><strong>Rope data</strong> other than 3-strand nylon has not been checked against a datasheet.</li>
      <li><strong>Grade 40 and 70 chain</strong> strength is calculated from the grade, not taken from a table.</li>
      <li><strong>Hull motion in waves</strong> is a simplified derivation, not a measured response.</li>
    </ul>
  </section>`;
