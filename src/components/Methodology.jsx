import React from 'react';
import { MODEL_CLASSES, REGIONS, SECTORS, PUE_DEFAULT, WUE_DEFAULT, DATASET_VERSION, DATASET_DATE } from '../data/factors.js';

export default function Methodology() {
  return (
    <div className="methodology">
      <section className="panel">
        <h2>Methodology</h2>
        <p>
          AI Emissions Lens converts activity data (tokens processed) into estimated greenhouse gas emissions and
          water use through published intensity factors. The model is deliberately simple so every step can be
          inspected and challenged.
        </p>
        <pre>{`Energy (kWh)  = Tokens × Energy-per-token (Wh/token) ÷ 1000 × PUE
CO₂e (kg)     = Energy (kWh) × Grid intensity (gCO₂e/kWh) ÷ 1000
Water (L)     = IT energy (kWh) × WUE (L/kWh)`}</pre>
        <p>
          Energy-per-token figures are <em>IT-equipment</em> energy for a blended input/output token; facility
          overhead (cooling, power distribution) is applied separately through PUE. Water uses IT energy because
          WUE is defined against it (on-site cooling water only — water embedded in electricity generation is
          excluded). Every estimate is presented as a central value with a low–high band taken from the spread in
          published measurements, because a single number would be false precision.
        </p>
        <p>
          <strong>Spend conversion.</strong> When token volume is unknown, API spend is converted at an
          approximate blended list price per model class (shown below). This is a rough proxy: real bills mix
          input/output prices, cached tokens and committed-use discounts.
        </p>
        <p>
          <strong>Scope classification.</strong> Third-party API usage is a purchased service: Scope 3, Category 1
          (purchased goods and services), feeding the gross Scope 3 line of ESRS E1-6. Self-hosted inference is
          Scope 2 (purchased electricity); its hardware lifecycle belongs in Scope 3 but is not quantified in v0.
        </p>
      </section>

      <section className="panel">
        <h2>Factor dataset <span className="tag">v{DATASET_VERSION} · {DATASET_DATE}</span></h2>

        <h3>Energy per token, by model class</h3>
        <table className="factors">
          <thead>
            <tr><th>Class</th><th>Central (Wh/token)</th><th>Range</th><th>Blended price (USD/M tokens)</th><th>Basis</th></tr>
          </thead>
          <tbody>
            {MODEL_CLASSES.map((m) => (
              <tr key={m.id}>
                <td>{m.label}</td>
                <td>{m.whPerToken.central}</td>
                <td>{m.whPerToken.low} – {m.whPerToken.high}</td>
                <td>{m.priceUsdPerMTokens ?? 'n/a'}</td>
                <td>{m.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="src">
          Primary anchors: Epoch AI (2025), “How much energy does ChatGPT use?” (~0.3 Wh per typical GPT-4o
          query); EuroMLSys ’25, “Advocating Energy-per-Token in LLM Inference” (per-token measurement spread);
          Google (2025), “Measuring the environmental impact of delivering AI at Google scale”, arXiv:2508.15734
          (0.24 Wh median Gemini Apps text prompt, full-stack); Mistral AI × ADEME/Carbone 4 LCA of Mistral
          Large 2 (2025). Reasoning/extended-thinking workloads can sit well above the high band.
        </p>

        <h3>Grid carbon intensity, by hosting region</h3>
        <table className="factors">
          <thead>
            <tr><th>Region</th><th>gCO₂e/kWh</th><th>Source</th><th>Data year</th></tr>
          </thead>
          <tbody>
            {REGIONS.map((r) => (
              <tr key={r.id}>
                <td>{r.label}</td>
                <td>{r.gco2PerKwh}</td>
                <td>{r.source}</td>
                <td>{r.sourceYear}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="src">
          Single source and vintage (Ember, 2024 generation data) used across all regions so comparisons are
          internally consistent. Location-based factors; market-based instruments (PPAs, RECs) are not modelled.
        </p>

        <h3>Facility overhead</h3>
        <table className="factors">
          <thead>
            <tr><th>Factor</th><th>Default</th><th>Plausible range</th><th>Basis</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>PUE</td>
              <td>{PUE_DEFAULT.value}</td>
              <td>{PUE_DEFAULT.range.low} – {PUE_DEFAULT.range.high}</td>
              <td>{PUE_DEFAULT.source}</td>
            </tr>
            <tr>
              <td>WUE (L/kWh)</td>
              <td>{WUE_DEFAULT.value}</td>
              <td>{WUE_DEFAULT.range.low} – {WUE_DEFAULT.range.high}</td>
              <td>{WUE_DEFAULT.source}</td>
            </tr>
          </tbody>
        </table>

        <h3>Sector benchmarks <span className="tag">illustrative</span></h3>
        <table className="factors">
          <thead>
            <tr><th>Sector</th><th>kg CO₂e / employee / year (AI inference)</th></tr>
          </thead>
          <tbody>
            {SECTORS.map((s) => (
              <tr key={s.id}>
                <td>{s.label}</td>
                <td>{s.kgCo2ePerEmployeeYear}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="src">
          No published dataset of AI-inference emissions per employee by sector exists. These are illustrative
          defaults (assumed adoption levels run through this tool's own central factors) so a single number has
          context. They are not empirical peer data and should not appear in a formal disclosure.
        </p>
      </section>

      <section className="panel">
        <h2>Limitations</h2>
        <p>
          The token-to-carbon mapping is inherently noisy: identical token counts produce very different
          footprints across model sizes, hardware generations, batch sizes and grid mixes. Specifically, this
          tool: estimates rather than measures; covers the inference phase only (training and embodied hardware
          are explicit non-goals for v0); counts on-site cooling water only; uses location-based grid factors;
          and converts spend to tokens at approximate list prices. Regulatory framing reflects the post-Omnibus
          CSRD/ESRS position as of mid-2026 — re-verify against the final simplified ESRS before relying on it.
          Output is a drafting aid, not an assured figure or legal advice.
        </p>
      </section>
    </div>
  );
}
