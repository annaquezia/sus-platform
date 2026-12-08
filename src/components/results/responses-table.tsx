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
    <div className="overflow-x-auto rounded-md border border-neutral-300 bg-white">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Respostas individuais: código, dez marcações e escore SUS
        </caption>
        <thead className="border-b border-neutral-300 text-left">
          <tr>
            <th scope="col" className="px-3 py-2">
              Código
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
          {responses.map((response) => (
            <tr key={response.code} className="border-t border-neutral-200">
              <th scope="row" className="px-3 py-2 text-left font-mono">
                {response.code}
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
    </div>
  );
}
