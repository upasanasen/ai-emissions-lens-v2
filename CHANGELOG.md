# Changelog

All notable changes to the **factor dataset** and the application are recorded here.
Dataset versions follow `YYYY.MM.patch`.

## [0.1.0] — 2026-06-10

### Application
- Initial v0 MVP: input panel (tokens / spend toggle), editable assumptions
  (energy-per-token, PUE, WUE), results with low–high bands, scope classification,
  illustrative sector benchmark, deterministic ESRS E1-6 disclosure snippet,
  methodology page, unit-tested pure calculation engine, GitHub Pages deploy workflow.

### Factor dataset v2026.06.0
- Energy-per-token bands per model class anchored to Epoch AI (2025),
  EuroMLSys '25 per-token measurements, Google's Gemini environmental report
  (arXiv:2508.15734) and the Mistral Large 2 LCA (2025).
- Grid carbon intensities from Ember (2024 generation data, single vintage):
  global 473, EU 213, US 384, UK 300, Germany 400, France 35, Sweden/Nordics 25,
  China 560, India 708 gCO₂e/kWh.
- PUE default 1.12 (hyperscale fleet averages; industry ~1.58).
- WUE default 1.0 L/kWh, conservative (provider fleets 0.19–0.30; industry ~1.8–1.9).
- Blended list prices for spend→token conversion: frontier $8/M, mid $2/M,
  small $0.30/M (approximate, mid-2026).
- Sector benchmarks: illustrative placeholders, clearly flagged.

### Known gaps (deliberate)
- Benchmarks are not empirical; replace if/when usable survey data exists.
- Verify Germany/UK figures against Ember's data explorer before wide publication
  (taken from secondary reporting of Ember data).
