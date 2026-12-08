import { SUS_SCALE, SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";
import type { StudyResponse, StudyResults } from "@/types/results";

const scoreFormat = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});
const meanFormat = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatScore(score: number | null, formatter = scoreFormat) {
  return score === null ? "Indisponível" : formatter.format(score);
}

const benchmark = 68;
const benchmarkSource =
  "https://uxpajournal.org/wp-content/uploads/sites/7/pdf/JUS_Lewis_May2018.pdf";

function BenchmarkSummary({
  mean,
  count,
}: {
  mean: number | null;
  count: number;
}) {
  const difference =
    mean === null ? null : Number((mean - benchmark).toFixed(2));
  const comparison =
    difference === null
      ? "A comparação ficará disponível após a primeira resposta."
      : difference === 0
        ? "A média coincide com a referência."
        : `${formatScore(Math.abs(difference))} pontos ${difference > 0 ? "acima" : "abaixo"} da referência.`;

  return (
    <div className="results-benchmark">
      <div>
        <h3>Escore médio SUS</h3>
        <p className="results-benchmark-value">
          {formatScore(mean, meanFormat)}
          {mean !== null && <span> / 100 pontos</span>}
        </p>
        <p>{comparison}</p>
      </div>
      <div>
        <p className="results-benchmark-caption">
          Referência histórica: <strong>{benchmark} pontos</strong>
        </p>
        <div className="results-benchmark-visual" aria-hidden="true">
          <span
            className="results-benchmark-reference"
            style={{ left: `${benchmark}%` }}
          />
          {mean !== null && (
            <span
              className="results-benchmark-dot"
              style={{ left: `${mean}%` }}
            />
          )}
        </div>
        <div className="results-axis" aria-hidden="true">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
        <p className="results-benchmark-note">
          {count === 3
            ? "Com apenas três respostas, a comparação é descritiva."
            : "Considere o tamanho da amostra ao interpretar a média."}{" "}
          <a href={benchmarkSource}>Fonte da referência</a>
        </p>
      </div>
    </div>
  );
}

export function ScoreDistribution({
  responses,
}: {
  responses: StudyResponse[];
}) {
  return (
    <section
      className="results-distribution"
      aria-labelledby="distribution-title"
    >
      <h2 id="distribution-title">Distribuição dos escores</h2>
      <p>
        Cada ponto é uma resposta na escala de 0 a 100. O traço indica a
        referência de {benchmark}.
      </p>
      {responses.length ? (
        <>
          <div className="results-chart-axis" aria-hidden="true">
            <span />
            <div className="results-axis">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </div>
            <span />
          </div>
          <dl className="results-chart">
            {responses.map(({ code, score }, index) => (
              <div key={code}>
                <dt>{index + 1}</dt>
                <dd>
                  <span className="results-score-track" aria-hidden="true">
                    <span
                      className="results-score-reference"
                      style={{ left: `${benchmark}%` }}
                    />
                    <span
                      className="results-score-dot"
                      style={{ left: `${score}%` }}
                    />
                  </span>
                  <strong>{formatScore(score)}</strong>
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p>Este estudo ainda não tem respostas.</p>
      )}
    </section>
  );
}

export function ItemAnalysis({ responses }: { responses: StudyResponse[] }) {
  return (
    <section className="results-items" aria-labelledby="results-items-title">
      <h2 id="results-items-title">Respostas por afirmação</h2>
      <p>
        Veja quantas pessoas escolheram cada opção. Nas afirmações negativas,
        concordar indica uma dificuldade percebida.
      </p>
      {responses.length ? (
        <ol className="results-item-list">
          {SUS_STATEMENTS.map((statement, item) => {
            const counts = SUS_SCALE.map(
              (_, option) =>
                responses.filter(({ answers }) => answers[item] === option + 1)
                  .length,
            );
            return (
              <li key={statement}>
                <h3>
                  <span>{item + 1}.</span> {statement}
                </h3>
                <p>
                  {item % 2 === 0 ? "Afirmação positiva" : "Afirmação negativa"}
                </p>
                <dl className="results-item-counts">
                  {SUS_SCALE.map((choice, option) => (
                    <div key={choice.value}>
                      <dt>{choice.label}</dt>
                      <dd>{counts[option]}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ol>
      ) : (
        <p>Os totais por afirmação aparecem depois da primeira resposta.</p>
      )}
    </section>
  );
}

export function ResultsSummary({ results }: { results: StudyResults }) {
  return (
    <section
      className="results-summary"
      aria-labelledby="results-summary-title"
    >
      <h2 id="results-summary-title">Resumo do estudo</h2>
      <BenchmarkSummary mean={results.mean} count={results.total} />
      <dl className="results-metrics">
        <div>
          <dt>Respostas</dt>
          <dd>{results.total}</dd>
        </div>
        <div>
          <dt>Menor escore</dt>
          <dd>{formatScore(results.min)}</dd>
        </div>
        <div>
          <dt>Maior escore</dt>
          <dd>{formatScore(results.max)}</dd>
        </div>
      </dl>
    </section>
  );
}
