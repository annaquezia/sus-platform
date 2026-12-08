"use client";

import { type SubmitEvent, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useSubmitResponse } from "@/hooks/mutations";
import { SUS_SCALE, SUS_STATEMENTS } from "@/lib/config/sus-questionnaire";
import { cn } from "@/lib/utils/cn";
import { createUuid } from "@/lib/utils/uuid";
import { errorMessage } from "@/services/api";
import type { ResponseReceipt } from "@/types/public-studies";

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
  const errorId = `q${number}-error`;

  return (
    <fieldset
      id={`q${number}`}
      aria-describedby={isMissing ? errorId : undefined}
      className={cn(
        "flex flex-col gap-3 rounded-md border bg-white p-4",
        isMissing ? "border-red-700" : "border-neutral-300",
      )}
    >
      <legend className="px-1 font-medium">
        {number}. {statement}
      </legend>

      <div className="grid grid-cols-5 gap-2">
        {SUS_SCALE.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-neutral-400 p-2 has-checked:border-neutral-900 has-checked:bg-neutral-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-700"
          >
            <input
              type="radio"
              id={`q${number}-option-${option.value}`}
              name={`q${number}`}
              value={option.value}
              checked={answer === option.value}
              onChange={() => onAnswer(option.value)}
            />
            <span aria-hidden={option.label ? true : undefined}>
              {option.value}
            </span>
            {option.label && (
              <span className="sr-only">
                {option.value} — {option.label}
              </span>
            )}
          </label>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex justify-between gap-4 text-xs text-neutral-700"
      >
        <span>1 — {SUS_SCALE[0].label}</span>
        <span className="text-right">5 — {SUS_SCALE[4].label}</span>
      </div>

      {isMissing && (
        <p id={errorId} className="text-sm text-red-700">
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
  /** One idempotency key per attempt: retries reuse it, so nothing duplicates. */
  const submissionIdRef = useRef<string | null>(null);

  const isStillMissing = (number: number) =>
    reportedMissing.includes(number) && answers[number - 1] === null;
  const showSummary = reportedMissing.some(isStillMissing);

  function handleAnswer(index: number, value: number) {
    setAnswers(answers.map((answer, i) => (i === index ? value : answer)));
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

    setReportedMissing([]);
    submissionIdRef.current ??= createUuid();
    submitResponse.mutate(
      { submissionId: submissionIdRef.current, answers },
      { onSuccess: onSubmitted },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <h2 className="text-lg font-medium">Questionário</h2>
      <p className="text-sm text-neutral-700">
        Para cada afirmação, escolha de 1 (discordo totalmente) a 5 (concordo
        totalmente).
      </p>

      {showSummary && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-md border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <p className="font-medium">
            Faltam respostas para {reportedMissing.length}{" "}
            {reportedMissing.length === 1 ? "afirmação" : "afirmações"}:
          </p>
          <ul className="flex flex-wrap gap-x-3">
            {reportedMissing.map((number) => (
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

      {submitResponse.isError && (
        <Alert tone="error">{errorMessage(submitResponse.error)}</Alert>
      )}

      <div>
        <Button type="submit" disabled={submitResponse.isPending}>
          {submitResponse.isPending ? "Enviando…" : "Enviar respostas"}
        </Button>
      </div>
    </form>
  );
}
