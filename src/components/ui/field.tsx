import {
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
} from "react";
import { cn } from "@/lib/utils/cn";

const control =
  "w-full rounded-[.85rem] border border-[var(--line)] bg-white px-3 py-2 text-base aria-invalid:border-red-700";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** Label, hint and error message wired to the control for screen readers. */
function FieldShell({ id, label, hint, error, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-neutral-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  return cn(hint && `${id}-hint`, error && `${id}-error`) || undefined;
}

interface FieldProps {
  label: string;
  hint?: string;
  /** Validation message; also marks the control as invalid. */
  error?: string;
}

export type TextFieldProps = FieldProps &
  InputHTMLAttributes<HTMLInputElement> & {
    endAction?: ReactNode;
  };

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  endAction,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const input = (
    <input
      id={fieldId}
      className={cn(control, "min-h-11", className)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(fieldId, hint, error)}
      {...rest}
    />
  );

  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error}>
      {endAction ? (
        <div className="field-with-action">
          {input}
          {endAction}
        </div>
      ) : (
        input
      )}
    </FieldShell>
  );
}

export type TextAreaFieldProps = FieldProps &
  TextareaHTMLAttributes<HTMLTextAreaElement>;

export function TextAreaField({
  label,
  hint,
  error,
  id,
  className,
  rows = 5,
  ...rest
}: TextAreaFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error}>
      <textarea
        id={fieldId}
        rows={rows}
        className={cn(control, className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        {...rest}
      />
    </FieldShell>
  );
}
