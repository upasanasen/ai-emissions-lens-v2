/**
 * Pure calculation engine. No UI, no I/O, fully deterministic.
 *
 * Core formula (per PRD §5):
 *   Energy (kWh) = Tokens × Energy-per-token (Wh/token) ÷ 1000 × PUE
 *   CO2e (kg)    = Energy (kWh) × Grid intensity (gCO2e/kWh) ÷ 1000
 *   Water (L)    = IT Energy (kWh) × WUE (L/kWh)
 *
 * Note on water: WUE is defined against IT energy (on-site cooling), so the
 * water line intentionally excludes the PUE multiplier.
 */

import {
  getModelClass,
  getRegion,
  PUE_DEFAULT,
  WUE_DEFAULT,
} from '../data/factors.js';

/**
 * Convert API spend to an estimated token volume using the class's blended
 * list price. Approximate by design — billing mixes input/output prices,
 * caching discounts and committed-use deals.
 */
export function tokensFromSpend(spendUsd, modelClassId) {
  const mc = getModelClass(modelClassId);
  if (!mc) throw new Error(`Unknown model class: ${modelClassId}`);
  if (mc.priceUsdPerMTokens == null) {
    throw new Error('Spend conversion unavailable for self-hosted models');
  }
  if (!(spendUsd >= 0)) throw new Error('Spend must be a non-negative number');
  return (spendUsd / mc.priceUsdPerMTokens) * 1_000_000;
}

/**
 * Main estimate.
 *
 * @param {object} input
 * @param {number} input.tokens          blended token volume for the period
 * @param {string} input.modelClassId    one of MODEL_CLASSES ids
 * @param {string} input.regionId        one of REGIONS ids
 * @param {object} [input.overrides]     { pue, wue, whPerToken } user edits
 * @returns {object} estimate with central/low/high bands and resolved assumptions
 */
export function estimate({ tokens, modelClassId, regionId, overrides = {} }) {
  const mc = getModelClass(modelClassId);
  const region = getRegion(regionId);
  if (!mc) throw new Error(`Unknown model class: ${modelClassId}`);
  if (!region) throw new Error(`Unknown region: ${regionId}`);
  if (!(tokens >= 0)) throw new Error('Tokens must be a non-negative number');

  const pue = overrides.pue ?? PUE_DEFAULT.value;
  const wue = overrides.wue ?? WUE_DEFAULT.value;

  // If the user overrides the central Wh/token, scale the class's low/high
  // band proportionally so the estimate keeps an honest range.
  let wht = mc.whPerToken;
  if (overrides.whPerToken != null) {
    const ratio = overrides.whPerToken / mc.whPerToken.central;
    wht = {
      central: overrides.whPerToken,
      low: mc.whPerToken.low * ratio,
      high: mc.whPerToken.high * ratio,
    };
  }

  const band = (whPerToken) => {
    const itKwh = (tokens * whPerToken) / 1000;
    const facilityKwh = itKwh * pue;
    return {
      itKwh,
      kwh: facilityKwh,
      co2eKg: (facilityKwh * region.gco2PerKwh) / 1000,
      waterL: itKwh * wue,
    };
  };

  const central = band(wht.central);
  const low = band(wht.low);
  const high = band(wht.high);

  return {
    tokens,
    energyKwh: { central: central.kwh, low: low.kwh, high: high.kwh },
    co2eKg: { central: central.co2eKg, low: low.co2eKg, high: high.co2eKg },
    waterL: { central: central.waterL, low: low.waterL, high: high.waterL },
    scope: classifyScope(modelClassId),
    assumptions: {
      modelClass: { id: mc.id, label: mc.label, whPerToken: wht, source: mc.source },
      region: { id: region.id, label: region.label, gco2PerKwh: region.gco2PerKwh, source: region.source },
      pue: { value: pue, overridden: overrides.pue != null, source: PUE_DEFAULT.source },
      wue: { value: wue, overridden: overrides.wue != null, source: WUE_DEFAULT.source },
      whPerTokenOverridden: overrides.whPerToken != null,
    },
  };
}

/**
 * GHG Protocol / ESRS classification (PRD §5):
 * - Third-party API usage → Scope 3, Category 1 (purchased goods & services)
 * - Self-hosted inference → Scope 2 (purchased electricity), with hardware
 *   lifecycle flagged (not quantified in v0).
 */
export function classifyScope(modelClassId) {
  if (modelClassId === 'selfhosted') {
    return {
      scope: 'Scope 2',
      category: 'Purchased electricity',
      esrs: 'ESRS E1-6 — gross Scope 2 GHG emissions',
      note: 'Hardware lifecycle (embodied) emissions are additionally relevant under Scope 3 but are not quantified in v0.',
    };
  }
  return {
    scope: 'Scope 3',
    category: 'Category 1 — purchased goods and services',
    esrs: 'ESRS E1-6 — gross Scope 3 GHG emissions',
    note: 'The reporting undertaking does not own or control the compute; vendor API usage is a purchased service.',
  };
}

/**
 * Benchmark the estimate against an illustrative sector intensity.
 * Returns null when headcount is absent or invalid.
 */
export function benchmark(co2eKgCentral, sector, headcount) {
  if (!sector || !(headcount > 0)) return null;
  const perEmployee = co2eKgCentral / headcount;
  const ratio = perEmployee / sector.kgCo2ePerEmployeeYear;
  return {
    perEmployeeKg: perEmployee,
    sectorPerEmployeeKg: sector.kgCo2ePerEmployeeYear,
    ratio,
    illustrative: sector.illustrative === true,
  };
}

/**
 * Plain-language interpretation used by the results panel and disclosure.
 * Everyday equivalences, both computed from widely used factors:
 * - average EU passenger car ≈ 120 gCO2e/km (EEA fleet-average order of magnitude)
 * - one economy seat London→New York ≈ 600 kgCO2e (typical calculator output)
 */
export function interpret(co2eKg) {
  const carKm = (co2eKg / 0.12);
  const flights = co2eKg / 600;
  return { carKm, flights };
}

/** Format helpers shared by UI and disclosure text (kept here for testability). */
export function fmt(n, digits = 1) {
  if (n == null || Number.isNaN(n)) return '—';
  if (n === 0) return '0';
  if (Math.abs(n) >= 1000) {
    return n.toLocaleString('en-GB', { maximumFractionDigits: 0 });
  }
  if (Math.abs(n) < 0.01) return n.toExponential(1);
  return n.toLocaleString('en-GB', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}
