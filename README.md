# TURING — Token Usage, Resources, Inference & Net-zero Guide

Estimate the greenhouse-gas (CO₂e) and water footprint of an organisation's
**LLM inference** usage, and turn it into a draft **ESRS E1-6** disclosure snippet.

Companies in scope of the CSRD must disclose gross Scope 1, 2 and 3 emissions under
ESRS E1-6. AI inference is a fast-growing source of those emissions; it sits inside
vendor API bills rather than energy meters, and there is no standard method for
accounting for it. This tool is a transparent, assumption-driven first pass at that gap.

> **This is an estimate, not a measured inventory or an assured figure.** It is a
> drafting and scoping aid. Applying it to real usage data for a regulated disclosure
> requires skilled judgement and documented, entity-specific assumptions.

## What it does

- **Inputs:** token volume (or API spend as a proxy), model class, hosting region,
  optional sector and headcount, and editable energy-per-token / PUE / WUE assumptions.
- **Outputs:** estimated CO₂e with a low–high band, energy (kWh), on-site cooling
  water (L), GHG Protocol scope classification, a plain-language read with everyday
  equivalences, an illustrative sector benchmark, an optional materiality sentence,
  and a copy-ready ESRS E1-6 disclosure snippet.
- A **Methodology page** exposing every formula, factor, source and limitation.
- **100% client-side** — no backend, no data leaves the browser.

## Design principles

1. **Ranges, not false precision.** The token-to-carbon mapping is genuinely noisy.
2. **Every assumption visible and editable.** The factor dataset is the IP; it is sourced and dated.
3. **Inference only.** Training and embodied-hardware emissions are explicit non-goals in v0.
4. **Transparency is the credibility,** not the magnitude of the number.

## Tech

Vite + React, plain CSS, Vitest. The calculation engine (`src/lib/engine.js`) is a
pure, tested module kept strictly separate from the UI so numbers stay reproducible.

```
src/
  data/factors.js        # sourced, dated emissions-factor dataset (the IP)
  lib/engine.js          # pure calculation engine
  lib/engine.test.js     # hand-checked unit tests
  lib/disclosure.js      # deterministic ESRS E1-6 snippet generator
  components/            # InputPanel, AssumptionsPanel, Results, Disclosure, Methodology
  App.jsx
```

## Run locally

```bash
npm install
npm test        # run the engine unit tests
npm run dev     # local dev server
npm run build   # production build to dist/
```

## Deploy to GitHub Pages

1. Push to a GitHub repo (e.g. `ai-emissions-lens`).
2. In `.github/workflows/deploy.yml`, set `VITE_BASE` to `"/<your-repo-name>/"`.
3. In the repo: **Settings → Pages → Source: GitHub Actions**.
4. Push to `main` — the workflow tests, builds and deploys automatically.

## Worked example (hand-checkable)

1 billion blended tokens, mid-size class (0.00015 Wh/token), PUE 1.12, EU grid
(213 gCO₂e/kWh), WUE 1.0 L/kWh:

```
IT energy  = 1e9 × 0.00015 / 1000          = 150 kWh
Facility   = 150 × 1.12                    = 168 kWh
CO₂e       = 168 × 213 / 1000              = 35.8 kg
Water      = 150 × 1.0                     = 150 L
```

This example is encoded as a unit test in `src/lib/engine.test.js`.

## Limitations (read before relying on any number)

- Estimate only; not measured, not assured, not legal or compliance advice.
- Inference only; excludes training and embodied hardware.
- On-site cooling water only; excludes water embedded in electricity generation.
- Location-based grid factors only; market-based instruments (PPAs/RECs) not modelled.
- Spend→token conversion uses approximate blended list prices.
- Sector benchmarks are **illustrative placeholders**, not empirical peer data.
- Regulatory statements reflect the post-Omnibus CSRD/ESRS position as of mid-2026
  and must be re-verified against the final simplified ESRS.

## Factor dataset

See `src/data/factors.js` for every value, its source and its vintage, and
`CHANGELOG.md` for dataset versioning. Key anchors: Epoch AI (2025), EuroMLSys '25,
Google's Gemini environmental report (arXiv:2508.15734), the Mistral Large 2 LCA
(2025), and Ember's 2024 grid-intensity data. Treat the dataset as the project's
core intellectual property — keep it current, and date every change.

## License

MIT — see `LICENSE`.
