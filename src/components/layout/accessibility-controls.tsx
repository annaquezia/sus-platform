"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { Suspense, useEffect, useState } from "react";

const themeKey = "sus-color-theme";
const textSizeKey = "sus-text-size";
const textSizes = ["100", "125", "150", "175", "200"];

function applyTextSize(size: string) {
  if (size === "100") {
    delete document.documentElement.dataset.textSize;
  } else {
    document.documentElement.dataset.textSize = size;
  }
}

function openLibrasWidget() {
  const widget = (
    window as Window & {
      VLibrasWidget?: { initBtn?: HTMLElement };
    }
  ).VLibrasWidget;
  const button = widget?.initBtn;
  if (!button || button.getClientRects().length === 0) return false;
  button.click();
  return true;
}

function applyTheme(enabled: boolean) {
  document.documentElement.toggleAttribute("data-accessible-colors", enabled);
}

export function AccessibilityControls({ allowLibras = false }) {
  return (
    <Suspense fallback={null}>
      <AccessibilityPreferences allowLibras={allowLibras} />
    </Suspense>
  );
}

function AccessibilityPreferences({ allowLibras }: { allowLibras: boolean }) {
  const pathname = usePathname();
  const showLibras =
    allowLibras &&
    (pathname === "/" ||
      pathname.startsWith("/s/") ||
      pathname === "/studies" ||
      pathname.startsWith("/studies/"));
  const [alternative, setAlternative] = useState(false);
  const [textSize, setTextSize] = useState("100");
  const [dismissedTextTip, setDismissedTextTip] = useState(false);
  const [libras, setLibras] = useState<
    "idle" | "loading" | "ready" | "loaded" | "error"
  >("idle");

  useEffect(() => {
    let enabled = document.documentElement.hasAttribute(
      "data-accessible-colors",
    );
    let size = document.documentElement.dataset.textSize ?? "100";
    try {
      enabled = localStorage.getItem(themeKey) === "alternative";
      const saved = localStorage.getItem(textSizeKey);
      if (saved && textSizes.includes(saved)) size = saved;
    } catch {
      // Keep the current theme when browser storage is unavailable.
    }
    applyTheme(enabled);
    setAlternative(enabled);
    applyTextSize(size);
    setTextSize(size);
  }, []);

  useEffect(() => {
    if (libras !== "ready") return;

    const deadline = Date.now() + 8000;
    function openWhenReady() {
      if (openLibrasWidget()) {
        setLibras("loaded");
        return true;
      }
      if (Date.now() >= deadline) {
        setLibras("error");
        return true;
      }
      return false;
    }

    if (openWhenReady()) return;
    const interval = window.setInterval(() => {
      if (openWhenReady()) window.clearInterval(interval);
    }, 100);
    return () => window.clearInterval(interval);
  }, [libras]);

  function toggleColors() {
    const enabled = !alternative;
    applyTheme(enabled);
    setAlternative(enabled);
    try {
      localStorage.setItem(themeKey, enabled ? "alternative" : "default");
    } catch {
      // The theme still works for the current visit.
    }
  }

  function changeTextSize(size: string) {
    setTextSize(size);
    applyTextSize(size);
    try {
      localStorage.setItem(textSizeKey, size);
    } catch {
      // The text size still works for the current visit.
    }
  }

  return (
    <fieldset
      className="accessibility-controls"
      data-text-tip-dismissed={dismissedTextTip}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDismissedTextTip(true);
      }}
    >
      <legend className="sr-only">Acessibilidade</legend>
      {showLibras && (
        <>
          <button
            type="button"
            className="accessibility-option"
            aria-disabled={libras === "loading" || libras === "ready"}
            aria-describedby={
              libras === "idle" || libras === "loaded"
                ? undefined
                : "libras-status"
            }
            onClick={() => {
              if (libras === "idle") setLibras("loading");
              if (libras === "loaded" || libras === "error") {
                if (!openLibrasWidget() && libras === "error") {
                  setLibras("ready");
                }
              }
            }}
          >
            Libras
          </button>
          <span id="libras-status" role="status">
            {(libras === "loading" || libras === "ready") &&
              "Carregando VLibras…"}
            {libras === "error" &&
              "O VLibras está indisponível. Recarregue a página para tentar novamente."}
          </span>
          {libras !== "idle" && (
            <Script
              src="https://vlibras.gov.br/app/vlibras-plugin.js"
              onReady={() => setLibras("ready")}
              onError={() => setLibras("error")}
            />
          )}
        </>
      )}
      <button
        type="button"
        className="accessibility-option"
        aria-pressed={alternative}
        onClick={toggleColors}
      >
        Cores acessíveis{alternative && <span aria-hidden="true"> ✓</span>}
      </button>
      <div className="accessibility-text-size">
        {[
          { step: -1, symbol: "A−", label: "Diminuir o tamanho do texto" },
          { step: 1, symbol: "A+", label: "Aumentar o tamanho do texto" },
        ].map(({ step, symbol, label }) => {
          const next = textSizes[textSizes.indexOf(textSize) + step];
          return (
            <button
              key={symbol}
              type="button"
              className="accessibility-option"
              aria-label={label}
              aria-disabled={!next}
              data-text-step={step}
              onFocus={() => setDismissedTextTip(false)}
              onPointerEnter={() => setDismissedTextTip(false)}
              onClick={() => {
                if (next) changeTextSize(next);
              }}
            >
              {symbol}
            </button>
          );
        })}
        <span className="sr-only" role="status">
          Tamanho do texto: {textSize}%
        </span>
      </div>
      <p className="accessibility-text-tip" aria-hidden="true">
        <span>Diminuir o tamanho do texto</span>
        <span>Aumentar o tamanho do texto</span>
      </p>
    </fieldset>
  );
}
