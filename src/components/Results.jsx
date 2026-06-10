import React from 'react';
import { fmt, interpret } from '../lib/engine.js';

function Band({ low, high, unit }) {
  return (
    <span className="band">
      range {fmt(low)} – {fmt(high)} {unit}
    </span>
  );
}

export default function Results({ result, bench, sector, region }) {
  if (!result) {
    return (
      <section className="panel">
        <h2>3 · Estimated footprint</h2>
        <p className="src">Enter a usage volume to see the estimate.</p>
      </section>
    );
  }

  const { co2eKg, energyKwh, waterL, scope } = result;
  const eq = interpret(co2eKg.central);
  const tonnes = co2eKg.central >= 1000;

  return (
    <section className="panel">
      <h2>3 · Estimated footprint</h2>

      <div className="metric">
        <span className="big">{tonnes ? fmt(co2eKg.central / 1000, 2) : fmt(co2eKg.central, 2)}</span>
        <span className="unit">{tonnes ? 'tCO₂e' : 'kg CO₂e'}</span>
        <Band
          low={tonnes ? co2eKg.low / 1000 : co2eKg.low}
          high={tonnes ? co2eKg.high / 1000 : co2eKg.high}
          unit={tonnes ? 'tCO₂e' : 'kg CO₂e'}
        />
      </div>
      <div className="metric">
        <span className="big">{fmt(energyKwh.central)}</span>
        <span className="unit">kWh electricity</span>
        <Band low={energyKwh.low} high={energyKwh.high} unit="kWh" />
      </div>
      <div className="metric">
        <span className="big">{fmt(waterL.central)}</span>
        <span className="unit">litres cooling water (on-site)</span>
        <Band low={waterL.low} high={waterL.high} unit="L" />
      </div>

      <p>
        Roughly equivalent to driving an average passenger car {fmt(eq.carKm, 0)} km
        {eq.flights >= 0.1 && <>, or about {fmt(eq.flights, 1)} one-way economy flights London→New York</>}.
        Grid basis: {region.label} at {region.gco2PerKwh} gCO₂e/kWh.
      </p>

      <h3>GHG Protocol / ESRS classification</h3>
      <p>
        <span className="tag">{scope.scope}</span>{' '}
        {scope.category} → {scope.esrs}
        <br />
        <span className="src">{scope.note}</span>
      </p>

      {bench && (
        <>
          <h3>Benchmark <span className="tag">illustrative</span></h3>
          <p>
            Your estimate works out at <strong>{fmt(bench.perEmployeeKg, 2)} kg CO₂e per employee per period</strong>,
            against an illustrative {sector.label.toLowerCase()} figure of {bench.sectorPerEmployeeKg} kg —{' '}
            {bench.ratio < 0.5 && 'well below typical AI-adoption levels for the sector.'}
            {bench.ratio >= 0.5 && bench.ratio <= 2 && 'in line with typical AI-adoption levels for the sector.'}
            {bench.ratio > 2 && 'above typical AI-adoption levels for the sector — worth a closer look at usage patterns.'}
          </p>
          <div className="note">
            Sector benchmarks are illustrative placeholders derived from assumed usage levels, not empirical
            peer data. They give a single number context; do not cite them in a formal disclosure.
          </div>
        </>
      )}

      <div className="note">
        This is an estimate band built from published intensity factors, not a measured inventory.
        Identical token volumes can differ several-fold in real footprint across hardware, batching and grid mix.
      </div>
    </section>
  );
}
