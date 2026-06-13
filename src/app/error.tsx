"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">
      <Container size="narrow">
        <Stack direction="column" gap="6">
          <span
            aria-hidden="true"
            role="presentation"
            className="font-display text-6xl font-semibold text-text-muted"
          >
            Error
          </span>
          <h1 className="font-display text-3xl font-medium text-text">
            Algo salió mal.
          </h1>
          <p className="font-body text-base md:text-lg text-text-muted leading-relaxed">
            Un error inesperado interrumpió la página. Probá de nuevo o volvé
            al inicio.
          </p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <button
              type="button"
              onClick={() => reset()}
              className={CTA_CLASS}
            >
              Intentar de nuevo <span aria-hidden="true">→</span>
            </button>
            <Link href="/" className={CTA_CLASS}>
              Volver al inicio <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
