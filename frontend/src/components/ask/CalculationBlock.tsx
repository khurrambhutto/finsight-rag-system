import type { Calculation } from '../../types';
import { pdfUrl } from '../../lib/format';

interface CalculationBlockProps {
  calculation: Calculation;
  documentId: string;
}

function amount(value: string, unit: string) {
  const number = Number(value);
  const shown = Number.isFinite(number) ? number.toLocaleString(undefined, { maximumFractionDigits: 4 }) : value;
  return unit === 'percent' ? `${shown}%` : `${shown} ${unit}`.trim();
}

/** The figures, formula and result of a calculation FinSight ran itself, each figure linked to its page. */
export function CalculationBlock({ calculation, documentId }: CalculationBlockProps) {
  if ('error' in calculation) {
    return <p className="calc calc-error">Calculation not verified: {calculation.error}</p>;
  }
  return (
    <section className="calc" aria-label="Calculation">
      <header className="calc-head">
        <span>{calculation.name}</span>
        <code className="calc-formula">{calculation.formula}</code>
      </header>
      <dl className="calc-inputs">
        {calculation.inputs.map((input, index) => (
          <div key={index} className="calc-row">
            <dt>
              <span className="calc-letter">{String.fromCharCode(97 + index)}</span>
              {input.label}
            </dt>
            <dd>
              {amount(input.value, input.unit)}
              <a className="calc-page" href={pdfUrl(documentId, input.page)} target="_blank" rel="noreferrer">p.&nbsp;{input.page}</a>
            </dd>
          </div>
        ))}
        <div className="calc-row calc-result">
          <dt>Result</dt>
          <dd>{calculation.display}</dd>
        </div>
      </dl>
    </section>
  );
}
