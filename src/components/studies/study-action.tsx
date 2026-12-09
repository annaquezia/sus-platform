"use client";

import { useRef } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/services/api";

interface StudyActionProps {
  label: string;
  description: string;
  studyTitle: string;
  pending: boolean;
  danger?: boolean;
  blocked?: boolean;
  error: unknown;
  onConfirm: (afterSuccess: () => void) => void;
}

export function StudyAction({
  label,
  description,
  studyTitle,
  pending,
  danger,
  blocked,
  error,
  onConfirm,
}: StudyActionProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button
        variant={danger ? "danger" : "primary"}
        disabled={pending || blocked}
        aria-describedby={blocked ? "publish-blocked" : undefined}
        onClick={() => {
          dialog.current?.showModal();
          cancel.current?.focus();
        }}
      >
        {label}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="study-action-title"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <h2 id="study-action-title" className="section-title">
          {label}?
        </h2>
        <p>
          <strong>{studyTitle}</strong>
        </p>
        <p>{description}</p>
        {Boolean(error) && <Alert tone="error">{errorMessage(error)}</Alert>}
        <div className="actions">
          <Button
            ref={cancel}
            variant="secondary"
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Cancelar
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            disabled={pending}
            onClick={() => onConfirm(() => dialog.current?.close())}
          >
            {pending ? "Aguarde…" : label}
          </Button>
        </div>
      </dialog>
    </>
  );
}
