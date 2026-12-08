"use client";

import Link from "next/link";
import { useRef } from "react";

export function CreateStudyButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="button create-study-trigger"
        type="button"
        onClick={() => dialog.current?.showModal()}
      >
        Criar estudo{" "}
        <span className="button-arrow" aria-hidden="true">
          ↗
        </span>
      </button>
      <dialog
        ref={dialog}
        className="create-study-dialog"
        aria-labelledby="create-study-title"
        aria-describedby="create-study-description"
      >
        <h2 id="create-study-title">Criar estudo</h2>
        <p id="create-study-description">
          Crie uma conta ou entre com sua conta de pesquisador.
        </p>
        <div className="create-study-options">
          <Link
            href="/register"
            className="button primary"
            onClick={() => dialog.current?.close()}
          >
            Criar conta
          </Link>
          <Link
            href="/login?redirect=%2Fstudies%2Fnew"
            className="button outline"
            onClick={() => dialog.current?.close()}
          >
            Fazer login
          </Link>
        </div>
        <form method="dialog">
          <button type="submit" className="button create-study-back">
            <span aria-hidden="true">←</span> Voltar
          </button>
        </form>
      </dialog>
    </>
  );
}
