"use client";

import { type SubmitEvent, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";
import { errorMessage, fieldError } from "@/services/api";
import type { CreateStudyRequest } from "@/types/studies";

interface StudyFormProps {
  initialValues?: CreateStudyRequest;
  submitLabel: string;
  isPending: boolean;
  /** Error of the last save, as thrown by the mutation. */
  error: unknown;
  /** Called on every edit, so the screen knows there is unsaved work. */
  onChange?: () => void;
  onSubmit: (values: CreateStudyRequest) => void;
}

const EMPTY_VALUES: CreateStudyRequest = {
  title: "",
  systemName: "",
  description: "",
};

/**
 * Wireframe — the three fields of a draft (FR-01), shared by the "new study"
 * and "edit draft" screens. Field messages come from the API's validation.
 */
export function StudyForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  isPending,
  error,
  onChange,
  onSubmit,
}: StudyFormProps) {
  const [values, setValues] = useState(initialValues);

  function handleChange(changes: Partial<CreateStudyRequest>) {
    setValues({ ...values, ...changes });
    onChange?.();
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isPending) onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {Boolean(error) && <Alert tone="error">{errorMessage(error)}</Alert>}

      <TextField
        label="Título"
        name="title"
        value={values.title}
        onChange={(event) => handleChange({ title: event.target.value })}
        error={fieldError(error, "title")}
        readOnly={isPending}
        required
      />
      <TextField
        label="Sistema avaliado"
        name="systemName"
        value={values.systemName}
        onChange={(event) => handleChange({ systemName: event.target.value })}
        error={fieldError(error, "systemName")}
        readOnly={isPending}
        required
      />
      <TextAreaField
        label="Descrição"
        name="description"
        hint="Explique o que é o estudo. O participante lê este texto antes de responder."
        value={values.description}
        onChange={(event) => handleChange({ description: event.target.value })}
        error={fieldError(error, "description")}
        readOnly={isPending}
        required
      />

      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
