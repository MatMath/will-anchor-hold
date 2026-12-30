# Validation of the chain calculation

What was checked, against what, and what was found (October 2026). Both data issues found here
have since been **fixed** in the app: chain data now comes from the published DIN 766 table, and the
uplift curve is the yacht-derived one in section 3.

## Summary

| Item | Result |
|---|---|
| Catenary equations (chain on the seabed, fully lifted, nearly straight) | **Confirmed.** Matches NREL MoorPy to 1 part in 10¹⁰ and an independent numerical integration to < 1 µm |
| Submerged weight factor 0.869 | **Confirmed** (steel 7850 kg/m³ in seawater 1025 kg/m³) |
| Chain axial stiffness EA | **Confirmed** within 1.4% of the DNV studless formula; it barely affects results anyway |
| DIN 766 chain weight | Was 3.2 kg/m at 12 mm vs 3.1 published. **Fixed:** the app now uses the published table |
| DIN 766 chain MBL | Was 2.5–5.5% too high (unsafe side). **Fixed:** the app now uses the published table |
| Anchor holding vs uplift angle | Was far harsher than any published source. **Fixed:** yacht-derived curve, see section 3 |
| Yacht example (Peter Smith, 12 mm × 48 m in 8 m) | Qualitatively **consistent** |
| Wind force at an angle (section 5) | Was 2.3× the head-on load at ±30° (measured 1.3–1.6×). **Fixed:** sin²/cos² blend gives 1.48× at ±30°, 2.46× at ±60° (measured 2–3×) |
| Bow lift in beam seas (section 5) | Roll was counted as bow motion. **Fixed:** only heave lifts the bow in a beam sea |
| Rode loads at anchor (section 5) | 2.3 kN at 7.5:1 and 10:1 in 30 kn (measured: "generally below 700 lb" = 3.1 kN). Short-scope snatch peaks are **not reproduced** |
| Rocna KB "Scope vs catenary" depth chart, simulations and wind loads | **Reproduced**: 7.51:1 vs 7.5:1 at 7 ft; 16 m wind loads −6% beam-on (section 4) |

## 1. Catenary — two independent checks

**NREL MoorPy.** MoorPy's `catenary()` (a port of Jason Jonkman's FAST/MAP catenary with seabed contact,
friction coefficient CB = 0) was run on 21 cases: three chains (8 mm × 30 m in 5 m, 10 mm × 40 m in
7.3 m, 12 mm × 60 m in 15 m), each from just-taut through chain partly on the seabed to fully lifted
and stretched beyond straight. Worst differences against the app:

| Quantity | Worst difference |
|---|---|
| Horizontal tension H | 2.8 × 10⁻¹¹ (relative) |
| Vertical tension at the roller | 3.3 × 10⁻¹² (relative) |
| Vertical (uplift) force at the anchor | 4 × 10⁻¹² N |
| Length of chain on the seabed | 4 × 10⁻¹² m |

A sample of those cases (10 mm chain, 40 m, 7.3 m from seabed to roller):

| Anchor → roller (m) | H (N) | On the seabed (m) | Uplift force at anchor (N) |
|---|---|---|---|
| 36.01 | 64.9 | 29.9 | 0 |
| 38.33 | 549.9 | 18.3 | 0 |
| 39.03 | 1 685 | 3.5 | 0 |
| 39.33 | 5 771 | 0 | 689 |
| 39.38 | 11 721 | 0 | 1 790 |

**Numerical integration.** `src/physics/validation.test.ts` integrates the chain's equilibrium
equations (dV/ds = w, dx/ds = H/T·(1 + T/EA), dz/ds = V/T·(1 + T/EA)) from the anchor with RK4 and
checks that the chain arrives exactly at the roller. It does, to < 1 µm, for all three chains across
the whole range. This checks the algebra of the closed form without relying on it.

**Lift-off rule of thumb.** The whole chain leaves the seabed when H ≥ w·(L² − Z²)/(2Z). This follows
from the catenary and is what the app shows; it is also why chain lifts so early in shallow water.

**Yacht cross-check (Peter Smith, petersmith.net.nz).** 12 mm chain, 48 m, 8 m from seabed to
roller (6:1). He reports that at 320 daN part of the chain still lies on the seabed and that at
2 000 daN the catenary has "all but disappeared". With 12 mm DIN 766 chain the app gives:

| Bow tension | On the seabed | Uplift at anchor | Rode angle at bow |
|---|---|---|---|
| 3 200 N | 4.7 m | 0° | 20.9° |
| 20 000 N | 0 m (fully lifted) | 7.8° | 11.4° |

Both match his description. The chain fully lifts at about 3.7 kN horizontal.

## 2. Chain data

**DIN 766 (Grade 3), Certex datasheet "Chain DIN 766A":**

| d (mm) | Published MBL (kN) | Old app MBL (kN) | Difference | Published weight (kg/m) | Old app weight (kg/m) |
|---|---|---|---|---|---|
| 6 | 17.65 | 18.10 | +2.5% | 0.75 | 0.75 |
| 8 | 31.38 | 32.17 | +2.5% | 1.35 | 1.35 |
| 10 | 49.00 | 50.27 | +2.6% | 2.25 | 2.25 |
| 12 | 68.64 | 72.38 | **+5.4%** | 3.1 | **3.2** |
| 16 | 123.56 | 128.68 | +4.1% | 5.8 | (5.8 by d² scaling from 14 mm: 5.75) |

The app's formula (320 N/mm² × 2 legs × πd²/4) overestimates the breaking load, most at 12 mm.
A UK retailer (GS Products) lists the same breaking loads (8 mm 3 000 kg, 12 mm 7 000 kg) with
slightly different weights (8 mm 1.4, 12 mm 3.4 kg/m), so weights vary by supplier by a few percent.
**Fixed:** the app uses the published DIN 766 table for Grade 30. Sizes not in the table (13, 14 mm)
are scaled by d² from the nearest listed size. Grade 40 / 70 values remain nominal (grade stress × 2 legs × area): check the
supplier's certificate.

**Axial stiffness.** DNV-OS-E302 (as given in the SINTEF SIMA/RIFLEX manual) has studless chain
EA = c·π·d² kN with c ≈ 27 − 0.02d for grade R3: 8.42 MN for 10 mm. The app uses 85.4·d² kN = 8.54 MN
(+1.4%). With fully lifted chain this changes the tension by well under 1%.

## 3. Anchor holding vs uplift angle

The app used to reduce holding to 75% at 5°, 50% at 10°, 30% at 15° and 20% at 20° of uplift. That
curve was a conservative rule of thumb and **was not supported by the sources found**:

| Uplift at anchor | Old app curve | API RP 2SK App. D (offshore drag anchors) | Yacht curve (now in the app) |
|---|---|---|---|
| 0–3° | 100% → 85% | 100% | 100% |
| 5° | 75% | 98% | 94% |
| 10° | 50% | 95% | 78% |
| 15° | 30% | 89% | 62% |
| 20° | 20% | 81% | 46% |

- **API RP 2SK Appendix D**, as tabulated in ABS (2013) *Offshore Anchor Data for Preliminary Design
  of Anchors of Floating Offshore Wind Turbines*, Table 6.2. It is for large, deeply buried offshore
  anchors (Vryhof, Bruce), under extreme conditions only. Yacht anchors bury much less deeply, so
  this is an upper bound.
- **US Navy mooring manual** (quoted in OTC 7491, *Vertical Loads on Drag Embedment Anchors*): up to 3°
  of line angle at the seabed causes no loss of anchor performance.
- **Sailing Foundation anchor tests (Fryer, 1995)**, based on Robert Smith's tests: "At 5:1 about 80%
  of each anchor's holding power should be achieved compared to 10:1 scope". With a nylon rode
  (nearly straight under load) that is an angle at the anchor of about 11.5° vs 5.7°. A straight line
  through "no loss up to 3°" that fits this 80% ratio loses about 3.15% per degree beyond 3°. That
  gives the "yacht data" column. It rests on one rule of thumb from scope tests, so treat it as indicative.

**Fixed:** the app now uses the yacht-derived curve: no loss up to 3°, then −3.15% per degree, with a
floor at 10%. It sits between the offshore standard and the old curve, and
the yacht tests support it. For the worked example (7.5° uplift) the holding factor went from 0.62 to
0.86, so the anchor ratio dropped from about 150% to 107% — still red.


## 4. Rocna Knowledge Base: "Scope vs catenary"

The Rocna KB article (by Peter Smith, Rocna's designer; same material as petersmith.net.nz) makes its
case with static simulations. Every claim with numbers reproduces with the app's model:

**Depth chart.** 8 mm chain, 500 daN in the system, constant 6.6° pull on the anchor. The Rocna
text only says the need for scope decreases with depth; the same chart on petersmith.net.nz gives the
end points: scope "decreases from 7.5:1 in 7′ water to less than 4:1 in nearly 100′". App,
8 mm DIN 766 chain (1.35 kg/m), scope measured from seabed to bow roller as the article defines it:

| Depth | 7 ft | 15 ft | 30 ft | 60 ft | 95 ft | 100 ft |
|---|---|---|---|---|---|---|
| Scope for 6.6° at 500 daN | **7.51:1** | 6.70:1 | 5.76:1 | 4.76:1 | 4.11:1 | 4.04:1 |
| Same with 1.6 kg/m (heavier 5/16″ US chain) | 7.36:1 | 6.48:1 | 5.52:1 | 4.51:1 | **3.88:1** | 3.82:1 |

The 7 ft value matches exactly; near 100 ft the app gives 3.9–4.1:1 depending on the chain weight
assumed (the article does not state it).

**20 kn vs 50 kn simulations.** 48 m of 12 mm chain, 8 m from seabed to roller (6:1), 320 daN and
2 000 daN. The article: at 20 kn the catenary is "obvious"; at 50 kn it "has all but disappeared".

| Horizontal load | On the seabed | Uplift at anchor | Largest gap between chain and straight line |
|---|---|---|---|
| 3 200 N | 3.3 m | 0° | 2.27 m |
| 3 700 N | 0 m (just fully lifted) | 0° | 1.99 m |
| 10 000 N | 0 m | 6.0° | 0.74 m |
| 20 000 N | 0 m | 7.8° | 0.37 m |

This also bears out its main point: the load that lifts all the chain is low (3.7 kN here, about
the 20 kn load), so in a real blow the chain's weight no longer protects the anchor.

**Angles for a straight rode.** "At 8:1 … just over 7°": asin(1/8) = 7.18°. "The scope must be
doubled in order to halve the angle": 5:1 → 11.5°, 10:1 → 5.7°.

**Wind loads.** The article's loads scale exactly with V² (2 000 / 320 = (50/20)²). With the app's
windage estimator and beam-on wind, a 16 m monohull gives 302 daN at 20 kn and 1 884 daN at 50 kn
(article: 320 and 2 000, −6%). A 10 m boat at 40 kn gives 600 daN beam-on, 346 daN with the wind
30° off the bow and 260 daN head-on (article: 500 daN). The article's figures therefore correspond to a boat
nearly beam-on to the wind, or to a load that already includes dynamics, not to a boat lying head to wind.

Both the app and the article are static; neither includes snatch loads.


## 5. Waves and fishtailing

Both are optional (Waves & fishtailing section). They add loads on top of the static equilibrium; the
status chips and the "Peak loads" rows then show the worst of static, fishtail and largest-wave loads.

### Model

| Piece | What the app does | Source / basis |
|---|---|---|
| Wave height and period | User sets Hs; period defaults to Tp = 3.6·√Hs (steep young wind sea, steepness ≈ 1/20) | Steep end of the DNV-RP-C205 Tp range 3.6–5·√Hs (as implemented in SINTEF SIMA) |
| Largest wave | Peaks use H = 1.86·Hs, the largest of about 1 000 waves | Rayleigh wave-height distribution |
| Mean wave drift force | F = ρ·g·Hs²·W·Kr²/16 along the wind, W = waterline length beam-on / beam head-on, Kr² = 1 − e^(−2kd) with d the canoe-body draft | Full reflection ½ρgA² per metre (WikiWaves, *Wave drift forces*); A² → Hs²/8 in irregular seas; deep-water power transmission past a barrier of draft d |
| Wind at an angle | CdA(θ) = Cd_side·A_side·sin²θ + Cd_front·A_front·cos²θ, force straight downwind | Each face loaded by the wind component normal to it; fits the Practical Sailor yaw measurements below |
| Bow motion | Rigid hull fitted to the wave over its length along the wave: heave a·sin u/u, tilt a·3(sin u − u cos u)/u², u = k·L/2. The tilt lifts the bow in proportion to how far the bow is along the wave: fully in a head sea (pitch), not at all in a beam sea (roll) | Derived; → a for long waves, pure pitch (bow ±0.95a) when λ = L head-on, → 0 for short waves |
| Bow held down by the chain | Buoyancy stiffness at the bow ρ·g·A_wp/5 (heave ρgA and pitch ρgA/4 in series) against the chain's extra vertical pull | Derived from waterplane area |
| Surge in waves | Time simulation (RK4, 24 wave periods): boat mass + added mass driven by the water, linear damping (ζ = 0.15) on its motion relative to the water, against the full non-linear mooring force | Captures the snatch when slack chain comes tight; a test checks it matches linear spring–mass theory for tiny waves |
| Fishtailing | Swinging at anchor only: boat held at ±A° off head-to-wind and re-solved; the worse side is kept | Practical Sailor: the boat "sees" the wind in profile at the end of each swing |

### Fishtailing vs Practical Sailor

Practical Sailor (*Yawing and anchor holding*, load cell on the rode, trimaran test boat): 60° of yaw (±30°)
raised rode tension 30–60%; 120° (±60°) by 100–200%; yaw under 30° in total "typically has no significant
effect".

| Swing | App (12.8 m monohull, 30 kn, chain tension ÷ head-to-wind) | Old |sin θ| blend | Practical Sailor |
|---|---|---|---|
| ±15° | 1.13 × | 1.71 × | no significant effect |
| ±25° | 1.35 × | 2.12 × | — |
| ±30° | 1.48 × | 2.30 × | 1.3–1.6 × |
| ±60° | 2.46 × | 3.02 × | 2–3 × |

The app used to blend the side and frontal drag-areas on |sin θ| and |cos θ| (projected areas at full Cd),
which overstated every oblique load: fishtailing, and Med-mooring with the wind 30–60° off the bow.
**Fixed (November 2026):** CdA(θ) = Cd_side·A_side·sin²θ + Cd_front·A_front·cos²θ. Head-on and beam-on loads
are unchanged. The force is still drag only, straight downwind; side force and yaw moment are not modelled
(see missing-features.md, item 8). The default swing is ±25°.

### Rode loads vs Practical Sailor measurements

Practical Sailor (*Anchor testing and rode loads*): a 38 ft, 6-ton catamaran on all chain, no snubber, in
flat water with a sea breeze building to 30 kn (masthead), at scopes from just under 3:1 to 10:1. Loads
"generally stayed below 700 pounds" (3.1 kN) at 7:1 or more; under 3:1 the snatch peaks reached 1 125 lb
(5.0 kN) at 18 kn and 1 400 lb (6.2 kN) at 23 kn; at 10:1 they had "almost disappeared".
App, 12.8 m monohull swinging at anchor, 30 kn, ±25° fishtail, small chop Hs 0.2 m, largest wave:

| Scope | 3:1 | 4.1:1 | 5.5:1 | 7.5:1 | 10:1 |
|---|---|---|---|---|---|
| Chain peak | 3.2 kN | 2.4 kN | 2.3 kN | **2.3 kN** | **2.3 kN** (= fishtail alone: no snatch) |

At long scope the app agrees with the measurement (below 3.1 kN). **At short scope it does not**: the
measured peaks come from the boat sailing about at anchor and being brought up short, and the quasi-static
fishtail has no such momentum (missing-features.md, item 6). Treat short-scope results at anchor as a
lower bound. An earlier version of this section compared against 4.0 / 6.7 kN for "a 45 ft monohull"; those
figures could not be found in the article, and the apparent match came from the overstated oblique wind
force. The long-scope figures are regression tests in `src/physics/waves.test.ts`.

### Bow lift in beam seas

The rigid-hull fit gives a heave and a tilt along the wave direction. Beam-on, that tilt is roll, and a bow
roller on the centreline does not move with roll. The app used to add it to the bow motion anyway.
**Fixed (November 2026):** the tilt is scaled by the bow's distance along the wave. Worked example,
Med-moored beam-on at 30 kn, chain peak with the largest wave:

| Hs | Static chain | Peak, before | Peak, now |
|---|---|---|---|
| 0.2 m | 7.7 kN | 11.1 kN | 8.4 kN |
| 0.3 m | 8.0 kN | 18.6 kN | 11.0 kN |
| 0.5 m | 8.7 kN | 28.8 kN | 20.1 kN |

Loads still rise steeply in bigger waves because the chain is close to straight and the anchor is modelled
as fixed. Forum posts, not measurements we could check, put wave loads as high as 10 times
the wind loads (attributed to Alain Fraysse) and all-chain shock loads above 10 times the average. A nylon snubber
cuts the app's wave peaks by more than half (tested).

### Gust animation

"Animate 10 gusts" runs 10 gusts of varied strength (the strongest reaches the full gust speed), fishtail
swings with the set period, and wave groups whose largest wave (1.86·Hs) arrives with each gust peak.
Each instant the boat is put in equilibrium for the wind and heading, and its wave surge is integrated as
above. Tests check that without waves or fishtail it reproduces the static gust load to 1%, and that with
both its peak is within the range of the analysed peak.

### Limits

Quasi-static fishtail (no yaw dynamics or momentum, so no short-scope snatch from sailing at anchor); the
largest wave is assumed to arrive at the gust peak on the fishtail extreme (a stack of worst cases); wind
taken as uniform with height (the hull sees less than the 10 m or masthead wind); one degree of freedom for wave surge; bow motion from
a rigid hull fit (no pitch/heave resonance); no chain drag or seabed friction damping; anchor modelled as
fixed (in reality it drags once the load exceeds its holding). Treat wave peaks as indicative.

## Sources

- NREL MoorPy, `moorpy.Catenary.catenary` (Jonkman catenary with seabed contact): https://moorpy.readthedocs.io/
- MoorDyn catenary documentation (origin of the routine): https://moordyn.readthedocs.io/en/latest/doxygen/html/_q_slines_8hpp.html
- Certex, *Chain DIN 766A* datasheet: https://www.certex.dk/en_GB/download/productpage/39537
- GS Products, DIN 766 Grade 30 galvanised chain: https://www.gsproducts.co.uk/8mm-galvanised-steel-short-link-chain/, https://www.gsproducts.co.uk/12mm-galvanised-steel-short-link-chain/
- SINTEF SIMA/RIFLEX, chain cross-section (DNV-OS-E302 EA formula): https://sima.sintef.no/docs/latest/riflex/sima/context/ChainCrossSection.html
- ABS (2013), *Offshore Anchor Data for Preliminary Design of Anchors of Floating Offshore Wind Turbines*, Table 6.2: https://www.osti.gov/servlets/purl/1178273
- OTC 7491 (1994), *Vertical Loads on Drag Embedment Anchors* (archived copy): https://web.archive.org/web/20231130015846/https://stewart-usa.com/wp-content/uploads/2018/10/OTC-7491-Vertical-Loads-on-Drag-Embedment-Anchors-1994.pdf
- The Sailing Foundation (1995), *Anchor Tests, Puget Sound* (D. Fryer): https://www.ussailing.org/wp-content/uploads/2018/04/anchor-study.pdf
- Peter Smith, *Anchor rode catenary*: https://petersmith.net.nz/boat-anchors/catenary.php
- Rocna Knowledge Base, *Scope vs catenary*: https://kb.rocna.com/kb/Scope_vs_catenary
- WikiWaves, *Wave drift forces*: https://wikiwaves.org/index.php/Wave_Drift_Forces
- SINTEF SIMA, wave modelling (DNV-RP-C205 Tp/√Hs range): https://sima.sintef.no/docs/5.0/simo/modelling/environment/waves.html
- Practical Sailor, *Yawing and anchor holding*: https://www.practical-sailor.com/sails-rigging-deckgear/yawing-and-anchor-holding/
- Practical Sailor, *The science of stern anchoring*: https://www.practical-sailor.com/sails-rigging-deckgear/the-science-of-stern-anchoring/
- Practical Sailor, *Anchor testing and rode loads*: https://www.practical-sailor.com/sails-rigging-deckgear/anchor-testing-and-rode-loads/
- Alain Fraysse, *Dynamic behaviour — yawing and swinging*: http://alain.fraysse.free.fr/sail/rode/dynam/yawswing.htm
- Alain Fraysse, *Rode forces*: http://alain.fraysse.free.fr/sail/rode/forces/forces.htm
- H. Max Irvine (1981), *Cable Structures*, MIT Press: https://openlibrary.org/works/OL4125586W
- Robert Smith, ground tackle loads from *Anchors: Selection and Use*: https://www.plaisance-pratique.com/IMG/pdf/30-17-Smith.pdf
- Mantus Marine, *Anchor sizing*, with the ABYC H-40 load table: https://www.mantusmarine.com/?p=2539
- Samson, *Pro-Set 3-strand nylon*: https://www.samsonrope.com/mooring/pro-set-3
- Marlow, *3-strand nylon 14 mm*: https://www.shopusa.marlowropes.com/en-us/3str-nylon-14mm-white-100mr-cc0075
- Peter Smith, *Independent anchor performance testing*: https://petersmith.net.nz/boat-anchors/independent-performance-testing.php
- Rocna Knowledge Base, *Independent testing* (West Marine 2006): https://kb.rocna.com/kb/Testing_data
- Boating Magazine (2015), *Top anchors tested*: https://boatingmag.com/top-anchors-tested/
