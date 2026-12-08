import { SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";
import { formatScore } from "@/lib/utils/format";
import type { StudyResponse } from "@/types/results";

/**
 * Wireframe — individual view of a study (FR-07): the code of each response,
 * its ten markings and its SUS score. The table scrolls inside its own box on
 * narrow screens.
 */
export function ResponsesTable({ responses }: { responses: StudyResponse[] }) {
  return (
    <section
      className="results-table-scroll"
      aria-label="Tabela de respostas individuais"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: allow keyboard scrolling.
      tabIndex={0}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">
          Respostas individuais: número, código do envio, dez marcações e escore
          SUS
        </caption>
        <thead className="text-left">
          <tr>
            <th scope="col" className="px-3 py-2">
              Resposta nº
            </th>
            {SUS_STATEMENTS.map((statement, index) => (
              <th
                key={statement}
                scope="col"
                className="px-2 py-2 text-center"
                title={statement}
              >
                Q{index + 1}
              </th>
            ))}
            <th scope="col" className="px-3 py-2 text-right">
              Escore
            </th>
          </tr>
        </thead>
        <tbody>
          {responses.map((response, index) => (
            <tr key={response.code}>
              <th scope="row" className="px-3 py-2 text-left font-mono">
                <details className="results-response-code">
                  <summary aria-label={`Código da resposta ${index + 1}`}>
                    {index + 1}
                  </summary>
                  <span>Código: {response.code}</span>
                </details>
              </th>
              {response.answers.map((answer, index) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: the position is the item number
                  key={index}
                  className="px-2 py-2 text-center"
                >
                  {answer}
                </td>
              ))}
              <td className="px-3 py-2 text-right font-medium">
                {formatScore(response.score)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
