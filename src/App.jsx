import React, { useMemo, useState } from 'react';
import { MODEL_CLASSES, REGIONS, SECTORS, PUE_DEFAULT, WUE_DEFAULT, DATASET_VERSION, getModelClass, getRegion, getSector } from './data/factors.js';
import { estimate, tokensFromSpend, benchmark } from './lib/engine.js';
import InputPanel from './components/InputPanel.jsx';
import AssumptionsPanel from './components/AssumptionsPanel.jsx';
import Results from './components/Results.jsx';
import Disclosure from './components/Disclosure.jsx';
import Methodology from './components/Methodology.jsx';

export default function App() {
  const [tab, setTab] = useState('estimator');

  // FR1 inputs
  const [mode, setMode] = useState('tokens'); // 'tokens' | 'spend'
  const [tokensInput, setTokensInput] = useState('100'); // millions of tokens
  const [spendInput, setSpendInput] = useState('1000'); // USD for the period
  const [modelClassId, setModelClassId] = useState('mid');
  const [regionId, setRegionId] = useState('global');
  const [sectorId, setSectorId] = useState('');
  const [headcount, setHeadcount] = useState('');
  const [periodLabel, setPeriodLabel] = useState('financial year 2026');

  // FR2 editable assumptions (empty string = use default)
  const [pueInput, setPueInput] = useState('');
  const [wueInput, setWueInput] = useState('');
  const [whtInput, setWhtInput] = useState('');

  const modelClass = getModelClass(modelClassId);
  const spendUnavailable = modelClass?.priceUsdPerMTokens == null;

  const parsed = useMemo(() => {
    const num = (s) => {
      const v = parseFloat(s);
      return Number.isFinite(v) && v >= 0 ? v : null;
    };
    let tokens = null;
    let inputError = null;
    if (mode === 'tokens') {
      const m = num(tokensInput);
      tokens = m == null ? null : m * 1_000_000;
      if (tokens == null) inputError = 'Enter a token volume.';
    } else if (spendUnavailable) {
      inputError = 'Spend conversion is unavailable for self-hosted models — enter tokens directly.';
    } else {
      const s = num(spendInput);
      if (s == null) inputError = 'Enter an API spend.';
      else tokens = tokensFromSpend(s, modelClassId);
    }
    const overrides = {};
    const pue = num(pueInput);
    const wue = num(wueInput);
    const wht = num(whtInput);
    if (pue != null && pueInput !== '') overrides.pue = pue;
    if (wue != null && wueInput !== '') overrides.wue = wue;
    if (wht != null && whtInput !== '' && wht > 0) overrides.whPerToken = wht;
    return { tokens, overrides, inputError };
  }, [mode, tokensInput, spendInput, modelClassId, spendUnavailable, pueInput, wueInput, whtInput]);

  const result = useMemo(() => {
    if (parsed.tokens == null) return null;
    try {
      return estimate({ tokens: parsed.tokens, modelClassId, regionId, overrides: parsed.overrides });
    } catch {
      return null;
    }
  }, [parsed, modelClassId, regionId]);

  const bench = useMemo(() => {
    if (!result) return null;
    return benchmark(result.co2eKg.central, getSector(sectorId), parseFloat(headcount));
  }, [result, sectorId, headcount]);

  return (
    <div className="container">
      <header className="site">
        <h1>TURING — Token Usage, Resources, Inference & Net-zero Guide</h1>
        <p>
          Estimate the CO₂e and water footprint of your organisation's LLM inference usage, and draft an
          ESRS E1-6 disclosure snippet. Everything runs in your browser — no data leaves this page.
        </p>
        <nav className="tabs">
          <button className={tab === 'estimator' ? 'active' : ''} onClick={() => setTab('estimator')}>
            Estimator
          </button>
          <button className={tab === 'methodology' ? 'active' : ''} onClick={() => setTab('methodology')}>
            Methodology &amp; sources
          </button>
        </nav>
      </header>

      {tab === 'methodology' ? (
        <Methodology />
      ) : (
        <div className="layout">
          <div>
            <InputPanel
              mode={mode} setMode={setMode}
              tokensInput={tokensInput} setTokensInput={setTokensInput}
              spendInput={spendInput} setSpendInput={setSpendInput}
              modelClassId={modelClassId} setModelClassId={setModelClassId}
              regionId={regionId} setRegionId={setRegionId}
              sectorId={sectorId} setSectorId={setSectorId}
              headcount={headcount} setHeadcount={setHeadcount}
              periodLabel={periodLabel} setPeriodLabel={setPeriodLabel}
              modelClasses={MODEL_CLASSES} regions={REGIONS} sectors={SECTORS}
              spendUnavailable={spendUnavailable}
              inputError={parsed.inputError}
            />
            <AssumptionsPanel
              modelClass={modelClass}
              pueInput={pueInput} setPueInput={setPueInput}
              wueInput={wueInput} setWueInput={setWueInput}
              whtInput={whtInput} setWhtInput={setWhtInput}
              pueDefault={PUE_DEFAULT} wueDefault={WUE_DEFAULT}
            />
          </div>
          <div>
            <Results result={result} bench={bench} sector={getSector(sectorId)} region={getRegion(regionId)} />
            <Disclosure result={result} periodLabel={periodLabel} headcount={parseFloat(headcount)} />
          </div>
        </div>
      )}

      <footer className="site">
        Estimates only — not measured, not assured, not legal or compliance advice. Inference phase only.
        Factor dataset v{DATASET_VERSION}. All calculation is client-side.
      </footer>
    </div>
  );
}
