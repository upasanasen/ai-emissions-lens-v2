import React, { useMemo, useState } from 'react';
import { disclosureSnippet, materialityNote } from '../lib/disclosure.js';

export default function Disclosure({ result, periodLabel, headcount }) {
  const [copied, setCopied] = useState(false);
  const [includeMateriality, setIncludeMateriality] = useState(true);

  const text = useMemo(() => {
    if (!result) return '';
    const mNote = includeMateriality ? materialityNote(result.co2eKg.central, headcount) : null;
    return disclosureSnippet({
      result,
      periodLabel: periodLabel || 'the reporting period',
      companyContext: { materialityNote: mNote },
    });
  }, [result, periodLabel, headcount, includeMateriality]);

  if (!result) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — user can select manually */
    }
  };

  return (
    <section className="panel">
      <h2>4 · Draft ESRS E1-6 disclosure snippet</h2>
      <p className="src">
        Deterministic text generated from the figures above — same inputs, same words. Review and adapt before
        using in a real sustainability statement; this is a drafting aid, not compliance advice.
      </p>
      <label className="field" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          type="checkbox"
          checked={includeMateriality}
          onChange={(e) => setIncludeMateriality(e.target.checked)}
          style={{ width: 'auto' }}
        />
        <span>Include a materiality sentence (needs headcount)</span>
      </label>
      <pre className="snippet">{text}</pre>
      <button className="action" onClick={copy}>{copied ? 'Copied ✓' : 'Copy snippet'}</button>
    </section>
  );
}
