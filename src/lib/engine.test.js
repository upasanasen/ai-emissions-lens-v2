import { describe, it, expect } from 'vitest';
import { estimate, tokensFromSpend, classifyScope, benchmark, interpret } from './engine.js';
import { getSector } from '../data/factors.js';

describe('estimate — hand-checked central values', () => {
  // 1 billion blended tokens, mid-size class (0.00015 Wh/token central),
  // PUE 1.12, EU grid 213 gCO2e/kWh, WUE 1.0:
  //   IT energy   = 1e9 * 0.00015 / 1000        = 150 kWh
  //   Facility    = 150 * 1.12                  = 168 kWh
  //   CO2e        = 168 * 213 / 1000            = 35.784 kg
  //   Water       = 150 * 1.0                   = 150 L
  it('computes the documented worked example (1B tokens, mid, EU)', () => {
    const r = estimate({ tokens: 1e9, modelClassId: 'mid', regionId: 'eu' });
    expect(r.energyKwh.central).toBeCloseTo(168, 6);
    expect(r.co2eKg.central).toBeCloseTo(35.784, 6);
    expect(r.waterL.central).toBeCloseTo(150, 6);
  });

  // 1 million tokens, frontier (0.0005), global grid 473:
  //   IT = 0.5 kWh, facility = 0.56 kWh, CO2e = 0.26488 kg, water = 0.5 L
  it('computes frontier example on the global grid', () => {
    const r = estimate({ tokens: 1e6, modelClassId: 'frontier', regionId: 'global' });
    expect(r.energyKwh.central).toBeCloseTo(0.56, 6);
    expect(r.co2eKg.central).toBeCloseTo(0.26488, 6);
    expect(r.waterL.central).toBeCloseTo(0.5, 6);
  });

  it('returns a low < central < high band', () => {
    const r = estimate({ tokens: 1e8, modelClassId: 'frontier', regionId: 'us' });
    expect(r.co2eKg.low).toBeLessThan(r.co2eKg.central);
    expect(r.co2eKg.central).toBeLessThan(r.co2eKg.high);
    expect(r.energyKwh.low).toBeLessThan(r.energyKwh.high);
    expect(r.waterL.low).toBeLessThan(r.waterL.high);
  });

  it('water excludes the PUE multiplier (WUE is defined on IT energy)', () => {
    const r = estimate({
      tokens: 1e9,
      modelClassId: 'mid',
      regionId: 'eu',
      overrides: { pue: 2.0, wue: 1.0 },
    });
    // IT energy unchanged at 150 kWh → water stays 150 L even though PUE doubled
    expect(r.waterL.central).toBeCloseTo(150, 6);
    expect(r.energyKwh.central).toBeCloseTo(300, 6);
  });

  it('zero tokens yields zero everything', () => {
    const r = estimate({ tokens: 0, modelClassId: 'small', regionId: 'eu' });
    expect(r.energyKwh.central).toBe(0);
    expect(r.co2eKg.high).toBe(0);
    expect(r.waterL.low).toBe(0);
  });

  it('applies PUE and WUE overrides', () => {
    const r = estimate({
      tokens: 1e9,
      modelClassId: 'mid',
      regionId: 'eu',
      overrides: { pue: 1.5, wue: 0.3 },
    });
    expect(r.energyKwh.central).toBeCloseTo(225, 6); // 150 * 1.5
    expect(r.waterL.central).toBeCloseTo(45, 6); // 150 * 0.3
    expect(r.assumptions.pue.overridden).toBe(true);
    expect(r.assumptions.wue.overridden).toBe(true);
  });

  it('scales the band proportionally when Wh/token is overridden', () => {
    const r = estimate({
      tokens: 1e6,
      modelClassId: 'mid',
      regionId: 'eu',
      overrides: { whPerToken: 0.0003 }, // 2× the class central of 0.00015
    });
    expect(r.assumptions.modelClass.whPerToken.central).toBeCloseTo(0.0003, 12);
    expect(r.assumptions.modelClass.whPerToken.low).toBeCloseTo(0.00012, 12); // 0.00006 * 2
    expect(r.assumptions.modelClass.whPerToken.high).toBeCloseTo(0.001, 12); // 0.0005 * 2
  });

  it('rejects invalid inputs', () => {
    expect(() => estimate({ tokens: -1, modelClassId: 'mid', regionId: 'eu' })).toThrow();
    expect(() => estimate({ tokens: 1, modelClassId: 'nope', regionId: 'eu' })).toThrow();
    expect(() => estimate({ tokens: 1, modelClassId: 'mid', regionId: 'nope' })).toThrow();
  });
});

describe('tokensFromSpend', () => {
  it('converts spend at the class blended list price', () => {
    // $800 at $8 per million tokens → 100M tokens
    expect(tokensFromSpend(800, 'frontier')).toBeCloseTo(100_000_000, 0);
    // $30 at $0.30 per million → 100M tokens
    expect(tokensFromSpend(30, 'small')).toBeCloseTo(100_000_000, 0);
  });

  it('is unavailable for self-hosted', () => {
    expect(() => tokensFromSpend(100, 'selfhosted')).toThrow();
  });

  it('rejects negative spend', () => {
    expect(() => tokensFromSpend(-5, 'mid')).toThrow();
  });
});

describe('classifyScope', () => {
  it('maps API usage to Scope 3 Category 1', () => {
    const s = classifyScope('frontier');
    expect(s.scope).toBe('Scope 3');
    expect(s.category).toMatch(/Category 1/);
  });
  it('maps self-hosted to Scope 2 with hardware note', () => {
    const s = classifyScope('selfhosted');
    expect(s.scope).toBe('Scope 2');
    expect(s.note).toMatch(/hardware/i);
  });
});

describe('benchmark', () => {
  it('computes per-employee intensity against the sector figure', () => {
    const sector = getSector('tech'); // 15 kg/employee/yr illustrative
    const b = benchmark(1500, sector, 100); // 15 kg per employee
    expect(b.perEmployeeKg).toBeCloseTo(15, 6);
    expect(b.ratio).toBeCloseTo(1, 6);
    expect(b.illustrative).toBe(true);
  });
  it('returns null without headcount', () => {
    expect(benchmark(1500, getSector('tech'), 0)).toBeNull();
    expect(benchmark(1500, null, 100)).toBeNull();
  });
});

describe('interpret', () => {
  it('produces sane everyday equivalences', () => {
    const i = interpret(120); // 120 kg ≈ 1000 car-km at 120 g/km
    expect(i.carKm).toBeCloseTo(1000, 3);
    expect(i.flights).toBeCloseTo(0.2, 3);
  });
});
