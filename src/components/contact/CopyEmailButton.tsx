"use client";

import { useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "ok" | "error";

export type CopyEmailButtonProps = {
  email: string;
};

const FEEDBACK_TIMEOUT_MS = 2000;
const FALLBACK_MESSAGE =
  "Tu navegador no permite copiar automáticamente. Seleccioná el email y copialo a mano.";

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);

  const scheduleReset = () => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setStatus("idle");
      timeoutRef.current = null;
    }, FEEDBACK_TIMEOUT_MS);
  };

  const handleClick = async () => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== "function"
      ) {
        throw new Error("clipboard-unavailable");
      }
      await navigator.clipboard.writeText(email);
      setStatus("ok");
    } catch {
      setStatus("error");
    }
    scheduleReset();
  };

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center rounded-md border border-border bg-transparent px-4 py-2 text-sm font-medium text-text hover:border-text hover:text-text focus-visible:border-text focus-visible:text-text transition-colors duration-base ease-out"
      >
        Copiar email
      </button>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-text-muted min-h-[1.5rem]"
      >
        {status === "ok" ? "¡Copiado!" : null}
        {status === "error" ? FALLBACK_MESSAGE : null}
      </span>
    </div>
  );
}
