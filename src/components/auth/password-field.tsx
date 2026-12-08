"use client";

import { useId, useState } from "react";
import { TextField, type TextFieldProps } from "@/components/ui/field";

export function PasswordField(
  props: Omit<TextFieldProps, "label" | "id" | "type" | "endAction">,
) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const action = visible ? "Ocultar" : "Mostrar";

  return (
    <TextField
      {...props}
      id={id}
      label="Senha"
      type={visible ? "text" : "password"}
      endAction={
        <button
          className="password-visibility"
          type="button"
          aria-controls={id}
          aria-label={`${action} senha`}
          onClick={() => setVisible(!visible)}
        >
          {action}
        </button>
      }
    />
  );
}
