/**
 * Deterministic ESRS E1-6 disclosure snippet generator.
 * Pure function of the estimate — no AI, no randomness, so the text is
 * reproducible from the same inputs.
 */

import { DATASET_VERSION } from '../data/factors.js';
import { fmt } from './engine.js';

export function disclosureSnippet({ result, periodLabel = 'the reporting period', companyContext = {} }) {
  const { co2eKg, energyKwh, waterL, scope, assumptions, tokens } = result;
  const t = (kg) => fmt(kg / 1000, 2); // tonnes
  const isScope2 = scope.scope === 'Scope 2';

  const lines = [];

  lines.push(
    `${isScope2 ? 'Scope 2 — self-hosted AI inference' : 'Scope 3, Category 1 — purchased AI inference services'} (${scope.esrs})`
  );
  lines.push('');
  lines.push(
    `During ${periodLabel}, the undertaking's use of large language model (LLM) inference` +
      `${isScope2 ? ' on self-hosted infrastructure' : ' via third-party API services'} is estimated to have resulted in ` +
      `gross greenhouse gas emissions of ${t(co2eKg.central)} tCO2e ` +
      `(estimate range: ${t(co2eKg.low)}–${t(co2eKg.high)} tCO2e), ` +
      `corresponding to approximately ${fmt(energyKwh.central)} kWh of electricity consumption ` +
      `and an estimated ${fmt(waterL.central)} litres of on-site cooling water.`
  );
  lines.push('');
  lines.push(
    `The estimate is based on an activity volume of ${fmt(tokens, 0)} processed tokens (model class: ${assumptions.modelClass.label}), ` +
      `an energy intensity of ${assumptions.modelClass.whPerToken.central} Wh per token` +
      `${assumptions.whPerTokenOverridden ? ' (entity-specific value)' : ' (published estimate)'}, ` +
      `a power usage effectiveness (PUE) of ${assumptions.pue.value}, ` +
      `and a grid emission factor of ${assumptions.region.gco2PerKwh} gCO2e/kWh for ${assumptions.region.label} ` +
      `(${assumptions.region.source}).`
  );
  lines.push('');
  if (isScope2) {
    lines.push(scope.note);
    lines.push('');
  }
  if (companyContext.materialityNote) {
    lines.push(companyContext.materialityNote);
    lines.push('');
  }
  lines.push(
    `Methodology note: figures are estimates derived from published intensity factors rather than measured energy data, ` +
      `and cover the inference (use) phase only; model training and hardware lifecycle emissions are excluded. ` +
      `Emission factors per AI Emissions Lens factor dataset v${DATASET_VERSION}. ` +
      `These estimates support the undertaking's Scope ${isScope2 ? '2' : '3'} inventory and will be refined as vendor-specific data becomes available.`
  );

  return lines.join('\n');
}

/**
 * A short materiality reading the UI offers as an optional sentence.
 */
export function materialityNote(co2eKgCentral, headcount) {
  if (!(headcount > 0)) return null;
  const perEmployee = co2eKgCentral / headcount;
  // ~10 tCO2e/employee/yr is a common order of magnitude for a services
  // company's total footprint; AI inference at <0.1% of that is plainly
  // immaterial, at >1% it warrants tracking.
  const shareOfTypical = perEmployee / 10000;
  if (shareOfTypical < 0.001) {
    return 'Based on this estimate, AI inference emissions are currently immaterial relative to the undertaking\'s overall footprint, and are disclosed voluntarily in view of the rapid growth of this category.';
  }
  if (shareOfTypical < 0.01) {
    return 'Based on this estimate, AI inference emissions are a small but growing component of the undertaking\'s Scope 3 inventory and will be monitored for materiality.';
  }
  return 'Based on this estimate, AI inference emissions are a potentially material and growing component of the undertaking\'s emissions inventory.';
}
