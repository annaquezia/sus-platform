import { formatMean, formatScore } from "@/lib/utils/format";
import type { StudyResults } from "@/types/results";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-neutral-300 bg-white p-4">
      <dt className="text-sm text-neutral-700">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
    </div>
  );
}

/**
 * Wireframe — aggregated view of a study (FR-07): total of responses and
 * mean, minimum and maximum score. Without responses the three metrics read
 * "Indisponível" (BR-05).
 */
export function ResultsSummary({ results }: { results: StudyResults }) {
  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-3">
      <h2 id="summary-title" className="text-lg font-medium">
        Resumo
      </h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Total de respostas" value={String(results.total)} />
        <Metric label="Escore médio" value={formatMean(results.mean)} />
        <Metric label="Escore mínimo" value={formatScore(results.min)} />
        <Metric label="Escore máximo" value={formatScore(results.max)} />
      </dl>
      <p className="text-sm text-neutral-700">
        Escores em pontos SUS, de 0 a 100. Não representam porcentagem.
      </p>
    </section>
  );
}
