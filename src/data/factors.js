/**
 * AI Emissions Lens — factor dataset
 * ----------------------------------
 * This file is the project's core intellectual property. Every value carries
 * a source and a vintage year. Treat changes as dataset releases: bump
 * DATASET_VERSION and record the change in CHANGELOG.md.
 *
 * Conventions:
 * - Energy-per-token figures are *IT-equipment* energy in Wh per blended
 *   (input+output) token. Facility overhead is applied separately via PUE.
 * - All figures are estimates with stated ranges. The token-to-carbon mapping
 *   is genuinely noisy: identical token counts vary widely across model size,
 *   hardware generation, batch size and grid mix.
 */

export const DATASET_VERSION = '2026.06.0';
export const DATASET_DATE = '2026-06-10';

/* ------------------------------------------------------------------ */
/* Model classes — energy per blended token (Wh), central + range      */
/* ------------------------------------------------------------------ */
/*
 * Anchors used to set these bands:
 * - Epoch AI (2025): typical GPT-4o query ≈ 0.3 Wh for ~500 output tokens
 *   → ~0.0006 Wh per output token; blended figure lower because input
 *   tokens are far cheaper to process. Long-context queries are several×.
 *   https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use
 * - EuroMLSys '25 measurement survey: ~0.0001–0.002 Wh per output token
 *   across model sizes. https://euromlsys.eu/pdf/euromlsys25-27.pdf
 * - Google (2025), "Measuring the environmental impact of delivering AI at
 *   Google scale": median Gemini Apps text prompt = 0.24 Wh full-stack
 *   (incl. overhead and idle capacity). https://arxiv.org/abs/2508.15734
 * - Mistral AI × ADEME/Carbone 4 LCA (2025): Mistral Large 2, 1.14 gCO2e
 *   and 45 mL water per 400-token exchange (lifecycle, French grid).
 *
 * Note: "reasoning"/extended-thinking modes can be 10–70× more energy-
 * intensive per request than standard chat (EuroMLSys / TokenPowerBench
 * lines of work). That regime sits at or above the top of the frontier band;
 * users running heavy reasoning workloads should raise the per-token figure.
 */
export const MODEL_CLASSES = [
  {
    id: 'frontier',
    label: 'Frontier large (latest large proprietary models)',
    whPerToken: { central: 0.0005, low: 0.0002, high: 0.002 },
    priceUsdPerMTokens: 8.0,
    source:
      'Epoch AI (2025) ~0.3 Wh per typical GPT-4o query; EuroMLSys ’25 per-token measurements (upper band). Reasoning modes can exceed the high end.',
    sourceYear: 2025,
  },
  {
    id: 'mid',
    label: 'Mid-size proprietary',
    whPerToken: { central: 0.00015, low: 0.00006, high: 0.0005 },
    priceUsdPerMTokens: 2.0,
    source:
      'Interpolated from EuroMLSys ’25 per-token measurements; consistent with Google (2025) 0.24 Wh median Gemini prompt (full-stack) and Mistral Large 2 LCA (2025).',
    sourceYear: 2025,
  },
  {
    id: 'small',
    label: 'Small or distilled',
    whPerToken: { central: 0.00004, low: 0.00001, high: 0.00012 },
    priceUsdPerMTokens: 0.3,
    source:
      'Lower band of EuroMLSys ’25 per-token measurements for small/distilled models.',
    sourceYear: 2025,
  },
  {
    id: 'selfhosted',
    label: 'Self-hosted open weights',
    whPerToken: { central: 0.0003, low: 0.0001, high: 0.001 },
    priceUsdPerMTokens: null, // no API price — spend mode unavailable
    source:
      'Mid-range open-weights deployment per EuroMLSys ’25 / TokenPowerBench measurements; strongly hardware-dependent — override with measured figures where available.',
    sourceYear: 2025,
  },
];

/* ------------------------------------------------------------------ */
/* Grid carbon intensity (gCO2e/kWh), generation basis                 */
/* ------------------------------------------------------------------ */
/*
 * Source: Ember, Global Electricity Review 2025 (2024 data) and European
 * Electricity Review. Single source and vintage used deliberately so the
 * regional comparison is internally consistent.
 * https://ember-energy.org/latest-insights/global-electricity-review-2025/
 */
export const REGIONS = [
  { id: 'global', label: 'Global average / unknown', gco2PerKwh: 473, source: 'Ember Global Electricity Review 2025 (2024 data)', sourceYear: 2024 },
  { id: 'eu', label: 'EU (average)', gco2PerKwh: 213, source: 'Ember Global Electricity Review 2025 (2024 data)', sourceYear: 2024 },
  { id: 'us', label: 'United States', gco2PerKwh: 384, source: 'Ember Global Electricity Review 2025 (2024 data)', sourceYear: 2024 },
  { id: 'uk', label: 'United Kingdom', gco2PerKwh: 300, source: 'Ember (2024 data)', sourceYear: 2024 },
  { id: 'germany', label: 'Germany', gco2PerKwh: 400, source: 'Ember (2024 data)', sourceYear: 2024 },
  { id: 'france', label: 'France', gco2PerKwh: 35, source: 'Ember (2024 data)', sourceYear: 2024 },
  { id: 'sweden', label: 'Sweden / Nordics', gco2PerKwh: 25, source: 'Ember (2024 data)', sourceYear: 2024 },
  { id: 'china', label: 'China', gco2PerKwh: 560, source: 'Ember Global Electricity Review 2025 (2024 data)', sourceYear: 2024 },
  { id: 'india', label: 'India', gco2PerKwh: 708, source: 'Ember Global Electricity Review 2025 (2024 data)', sourceYear: 2024 },
];

/* ------------------------------------------------------------------ */
/* Facility overhead defaults                                          */
/* ------------------------------------------------------------------ */
export const PUE_DEFAULT = {
  value: 1.12,
  range: { low: 1.08, high: 1.6 },
  source:
    'Hyperscaler fleet averages ~1.08–1.12 (Google, Meta sustainability reporting); industry-wide average ~1.58 (Uptime Institute). Default assumes modern hyperscale hosting.',
  sourceYear: 2025,
};

export const WUE_DEFAULT = {
  value: 1.0,
  range: { low: 0.1, high: 1.9 },
  source:
    'On-site cooling water. Provider-reported: AWS 0.19 L/kWh, Microsoft 0.30 L/kWh fleet averages (2024–25); industry average ~1.8–1.9 L/kWh; hot/dry sites exceed 5. Default of 1.0 is deliberately conservative (errs high) because hosting location is usually unknown.',
  sourceYear: 2025,
};

/* ------------------------------------------------------------------ */
/* Sector benchmarks — ILLUSTRATIVE PLACEHOLDERS                       */
/* ------------------------------------------------------------------ */
/*
 * There is no published dataset of AI-inference emissions per employee by
 * sector. These figures are illustrative defaults so a single number has
 * context; they are NOT empirical peer data and are labelled as such in
 * the UI and in any generated disclosure text.
 * Basis: assumed tokens/employee/day by sector intensity of AI adoption,
 * run through this tool's own central factors (mid-size class, global grid).
 */
export const SECTORS = [
  { id: 'tech', label: 'Technology / software', kgCo2ePerEmployeeYear: 15, illustrative: true },
  { id: 'finance', label: 'Financial services', kgCo2ePerEmployeeYear: 10, illustrative: true },
  { id: 'profserv', label: 'Professional services / consulting', kgCo2ePerEmployeeYear: 8, illustrative: true },
  { id: 'manufacturing', label: 'Manufacturing', kgCo2ePerEmployeeYear: 4, illustrative: true },
  { id: 'retail', label: 'Retail / consumer', kgCo2ePerEmployeeYear: 2, illustrative: true },
  { id: 'other', label: 'Other / unsure', kgCo2ePerEmployeeYear: 5, illustrative: true },
];

export function getModelClass(id) {
  return MODEL_CLASSES.find((m) => m.id === id);
}
export function getRegion(id) {
  return REGIONS.find((r) => r.id === id);
}
export function getSector(id) {
  return SECTORS.find((s) => s.id === id);
}
