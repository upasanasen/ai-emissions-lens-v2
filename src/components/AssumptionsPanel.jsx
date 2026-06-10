import React from 'react';

export default function AssumptionsPanel({
  modelClass,
  pueInput, setPueInput,
  wueInput, setWueInput,
  whtInput, setWhtInput,
  pueDefault, wueDefault,
}) {
  return (
    <section className="panel">
      <h2>2 · Assumptions <span className="tag">editable</span></h2>
      <p className="src">
        Defaults are pre-filled from published sources. Leave a field blank to use the default; edit it to use
        your own figure. Every value is shown in the methodology page with its source.
      </p>

      <label className="field">
        <span className="lbl">Energy per token (Wh/token)</span>
        <input
          type="number" min="0" step="any" value={whtInput}
          onChange={(e) => setWhtInput(e.target.value)}
          placeholder={`default ${modelClass.whPerToken.central}`}
        />
        <span className="hint">
          Class default: {modelClass.whPerToken.central} Wh/token
          (range {modelClass.whPerToken.low}–{modelClass.whPerToken.high}). IT-equipment energy, blended
          input/output tokens.
        </span>
        <span className="src">{modelClass.source}</span>
      </label>

      <label className="field">
        <span className="lbl">PUE — power usage effectiveness</span>
        <input
          type="number" min="1" step="any" value={pueInput}
          onChange={(e) => setPueInput(e.target.value)}
          placeholder={`default ${pueDefault.value}`}
        />
        <span className="hint">
          Facility overhead multiplier. Default {pueDefault.value} (modern hyperscale);
          industry average is ~1.58.
        </span>
        <span className="src">{pueDefault.source}</span>
      </label>

      <label className="field">
        <span className="lbl">WUE — water usage effectiveness (L/kWh)</span>
        <input
          type="number" min="0" step="any" value={wueInput}
          onChange={(e) => setWueInput(e.target.value)}
          placeholder={`default ${wueDefault.value}`}
        />
        <span className="hint">
          On-site cooling water per kWh of IT energy. Default {wueDefault.value} (conservative);
          provider fleet averages run 0.19–0.30, hot/dry sites exceed 5.
        </span>
        <span className="src">{wueDefault.source}</span>
      </label>
    </section>
  );
}
