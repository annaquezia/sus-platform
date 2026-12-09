"use client";

import { type SubmitEvent, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useSubmitResponse } from "@/hooks/mutations";
import { SUS_SCALE, SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";
import { createUuid } from "@/lib/utils/uuid";
import { errorMessage } from "@/services/api";
import type { ResponseReceipt } from "@/types/public-studies";

const explanations = [
  "Pense se você escolheria usar este sistema novamente quando precisasse realizar tarefas parecidas.",
  "Considere se o sistema exigiu etapas ou esforço além do que você esperava para realizar as tarefas.",
  "Avalie o quão fácil ou difícil foi entender como usar o sistema para realizar as tarefas.",
  "Pense se você conseguiria usar o sistema por conta própria ou se precisaria de ajuda técnica.",
  "Considere como as funções se encaixaram durante o uso, por exemplo, ao passar de uma etapa para outra.",
  "Pense se telas ou ações semelhantes seguiram os mesmos padrões de funcionamento.",
  "Com base na sua experiência, estime como seria para alguém começar a usar o sistema.",
  "Considere quanto esforço foi necessário para navegar e concluir as tarefas.",
  "Pense no quanto se sentiu à vontade para tomar decisões e realizar ações no sistema.",
  "Considere o que precisou entender ou aprender antes de começar a usar o sistema.",
];

type Answers = Array<number | null>;

function isComplete(answers: Answers): answers is number[] {
  return answers.every((answer) => answer !== null);
}

interface SusItemProps {
  number: number;
  statement: string;
  answer: number | null;
  isMissing: boolean;
  onAnswer: (value: number) => void;
}

/** One statement with its five options, as a native radio group. */
function SusItem({
  number,
  statement,
  answer,
  isMissing,
  onAnswer,
}: SusItemProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const helpId = `q${number}-help`;
  const errorId = `q${number}-error`;

  return (
    <fieldset
      id={`q${number}`}
      aria-labelledby={`q${number}-statement`}
      aria-invalid={isMissing || undefined}
      aria-describedby={isMissing ? errorId : undefined}
      className="survey-question"
    >
      <legend>
        <span className="survey-question-heading">
          <span id={`q${number}-statement`}>
            {number}. {statement}
          </span>
          <button
            type="button"
            className="survey-help-button"
            aria-label={`Ajuda sobre a afirmação ${number}`}
            aria-expanded={helpOpen}
            aria-controls={helpId}
            onClick={() => setHelpOpen(!helpOpen)}
          >
            <span aria-hidden="true">?</span>
          </button>
        </span>
      </legend>
      <p id={helpId} className="survey-help-text" hidden={!helpOpen}>
        {explanations[number - 1]}
      </p>

      <div className="survey-options">
        {SUS_SCALE.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              id={`q${number}-option-${option.value}`}
              name={`q${number}`}
              value={option.value}
              aria-label={`${option.value} — ${option.label}`}
              checked={answer === option.value}
              onChange={() => onAnswer(option.value)}
            />
            <span className="survey-option-number" aria-hidden="true">
              {option.value}
            </span>
            <span className="survey-option-label" aria-hidden="true">
              {option.label}
            </span>
          </label>
        ))}
      </div>

      {isMissing && (
        <p id={errorId} className="survey-field-error">
          Escolha uma opção de 1 a 5 para a afirmação {number}.
        </p>
      )}
    </fieldset>
  );
}

interface SusQuestionnaireProps {
  slug: string;
  onSubmitted: (receipt: ResponseReceipt) => void;
}

/**
 * Wireframe — the SUS questionnaire (FR-04, FR-05): ten statements in the
 * instrument's order, five options each, nothing preselected. Usable with the
 * keyboard alone; errors and their location are announced (NFR-03).
 *
 * Consumes `POST /api/public/studies/:slug/responses`.
 */
export function SusQuestionnaire({ slug, onSubmitted }: SusQuestionnaireProps) {
  const submitResponse = useSubmitResponse(slug);
  const [answers, setAnswers] = useState<Answers>(() =>
    SUS_STATEMENTS.map(() => null),
  );
  /**
   * Statements left blank at the last submit. The summary keeps this snapshot
   * instead of following every click, so it is announced once, not on each
   * answer; it leaves the screen when the last of them is answered.
   */
  const [reportedMissing, setReportedMissing] = useState<number[]>([]);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  const reviewButton = useRef<HTMLButtonElement>(null);
  /** One idempotency key per attempt: retries reuse it, so nothing duplicates. */
  const submissionIdRef = useRef<string | null>(null);

  const isStillMissing = (number: number) =>
    reportedMissing.includes(number) && answers[number - 1] === null;
  const remaining = reportedMissing.filter(isStillMissing);
  const showSummary = remaining.length > 0;

  function openConfirmation() {
    if (!confirmation.current?.open) {
      submitResponse.reset();
      confirmation.current?.showModal();
      reviewButton.current?.focus();
    }
  }

  function handleAnswer(index: number, value: number) {
    const nextAnswers = answers.map((answer, i) =>
      i === index ? value : answer,
    );
    setAnswers(nextAnswers);

    if (!isComplete(answers) && isComplete(nextAnswers)) {
      openConfirmation();
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isComplete(answers)) {
      setReportedMissing(
        answers.flatMap((answer, index) =>
          answer === null ? [index + 1] : [],
        ),
      );
      // Wait for the summary to render, then move focus to it.
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    openConfirmation();
  }

  function confirmSubmission() {
    if (!isComplete(answers) || submitResponse.isPending) return;

    setReportedMissing([]);
    submissionIdRef.current ??= createUuid();
    submitResponse.mutate(
      { submissionId: submissionIdRef.current, answers },
      {
        onSuccess: (receipt) => {
          confirmation.current?.close();
          onSubmitted(receipt);
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <h2 className="text-lg font-medium">Questionário</h2>
      <p className="text-sm text-neutral-700">
        Para cada afirmação, escolha de 1 (discordo totalmente) a 5 (concordo
        totalmente).
      </p>
      <p role="status" className="survey-progress">
        {answers.filter((answer) => answer !== null).length} de{" "}
        {SUS_STATEMENTS.length} respondidas
      </p>

      {showSummary && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-md border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <p className="font-medium">
            Faltam respostas para {remaining.length}{" "}
            {remaining.length === 1 ? "afirmação" : "afirmações"}:
          </p>
          <ul className="flex flex-wrap gap-x-3">
            {remaining.map((number) => (
              <li key={number}>
                {/* The first option of the group: the link lands on a control. */}
                <a href={`#q${number}-option-1`} className="underline">
                  Afirmação {number}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {SUS_STATEMENTS.map((statement, index) => (
        <SusItem
          key={statement}
          number={index + 1}
          statement={statement}
          answer={answers[index] ?? null}
          isMissing={isStillMissing(index + 1)}
          onAnswer={(value) => handleAnswer(index, value)}
        />
      ))}

      <div>
        <Button type="submit" aria-haspopup="dialog">
          Enviar respostas
        </Button>
      </div>

      <dialog
        ref={confirmation}
        className="survey-confirmation"
        aria-labelledby="survey-confirm-title"
        aria-describedby="survey-confirm-description"
        onCancel={(event) => {
          if (submitResponse.isPending) event.preventDefault();
        }}
      >
        <h2 id="survey-confirm-title" className="section-title">
          Enviar suas respostas?
        </h2>
        <p id="survey-confirm-description">
          Você respondeu às dez afirmações. Confirme o envio ou volte para
          revisar suas escolhas.
        </p>
        {submitResponse.isError && (
          <Alert tone="error">{errorMessage(submitResponse.error)}</Alert>
        )}
        <div className="actions">
          <Button
            type="button"
            ref={reviewButton}
            variant="secondary"
            aria-disabled={submitResponse.isPending}
            onClick={() => {
              if (!submitResponse.isPending) confirmation.current?.close();
            }}
          >
            Revisar respostas
          </Button>
          <Button
            type="button"
            aria-disabled={submitResponse.isPending}
            onClick={confirmSubmission}
          >
            {submitResponse.isPending ? "Enviando…" : "Confirmar envio"}
          </Button>
        </div>
      </dialog>
    </form>
  );
}
