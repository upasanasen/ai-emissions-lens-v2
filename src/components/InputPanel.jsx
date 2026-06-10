import React from 'react';

export default function InputPanel({
  mode, setMode,
  tokensInput, setTokensInput,
  spendInput, setSpendInput,
  modelClassId, setModelClassId,
  regionId, setRegionId,
  sectorId, setSectorId,
  headcount, setHeadcount,
  periodLabel, setPeriodLabel,
  modelClasses, regions, sectors,
  spendUnavailable, inputError,
}) {
  return (
    <section className="panel">
      <h2>1 · Usage inputs</h2>

      <div className="toggle" role="tablist" aria-label="Input mode">
        <button className={mode === 'tokens' ? 'active' : ''} onClick={() => setMode('tokens')}>
          Token volume
        </button>
        <button
          className={mode === 'spend' ? 'active' : ''}
          onClick={() => setMode('spend')}
          disabled={spendUnavailable}
          title={spendUnavailable ? 'Not available for self-hosted models' : undefined}
        >
          API spend (proxy)
        </button>
      </div>

      {mode === 'tokens' ? (
        <label className="field">
          <span className="lbl">Tokens processed in the period (millions)</span>
          <input
            type="number" min="0" step="any" value={tokensInput}
            onChange={(e) => setTokensInput(e.target.value)}
          />
          <span className="hint">
            Blended input + output tokens. Most vendor dashboards report monthly token usage.
          </span>
        </label>
      ) : (
        <label className="field">
          <span className="lbl">API spend in the period (USD)</span>
          <input
            type="number" min="0" step="any" value={spendInput}
            onChange={(e) => setSpendInput(e.target.value)}
          />
          <span className="hint">
            Converted to tokens at an approximate blended list price for the selected model class.
            A rough proxy — prefer real token counts when you have them.
          </span>
        </label>
      )}

      <label className="field">
        <span className="lbl">Model class</span>
        <select value={modelClassId} onChange={(e) => setModelClassId(e.target.value)}>
          {modelClasses.map((m) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
        <span className="hint">
          Classes rather than individual models — energy per token varies more across size class than vendor.
        </span>
      </label>

      <label className="field">
        <span className="lbl">Hosting region (grid mix)</span>
        <select value={regionId} onChange={(e) => setRegionId(e.target.value)}>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>{r.label} — {r.gco2PerKwh} gCO₂e/kWh</option>
          ))}
        </select>
        <span className="hint">Where the inference compute runs, if known. Defaults to the global average.</span>
      </label>

      <h3>Optional company context</h3>
      <label className="field">
        <span className="lbl">Sector (for the benchmark)</span>
        <select value={sectorId} onChange={(e) => setSectorId(e.target.value)}>
          <option value="">— none —</option>
          {sectors.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="lbl">Headcount</span>
        <input
          type="number" min="0" step="1" value={headcount}
          onChange={(e) => setHeadcount(e.target.value)}
          placeholder="e.g. 1200"
        />
      </label>
      <label className="field">
        <span className="lbl">Reporting period label</span>
        <input
          type="text" value={periodLabel}
          onChange={(e) => setPeriodLabel(e.target.value)}
          placeholder="e.g. financial year 2026"
        />
        <span className="hint">Used verbatim in the disclosure snippet.</span>
      </label>

      {inputError && <div className="note">{inputError}</div>}
    </section>
  );
}
