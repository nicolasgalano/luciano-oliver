import Link from "next/link";
import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";

const CTA_CLASS =
  "inline-flex items-center gap-2 text-base md:text-lg font-medium text-text transition-colors duration-base ease-out hover:text-accent focus-visible:text-accent";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-16 md:py-24">
      <Container size="narrow">
        <Stack direction="column" gap="6">
          <span
            aria-hidden="true"
            role="presentation"
            className="font-display text-6xl font-semibold text-text-muted"
          >
            404
          </span>
          <h1 className="font-display text-3xl font-medium text-text">
            Esta página no existe.
          </h1>
          <p className="font-body text-base md:text-lg text-text-muted leading-relaxed">
            Tal vez el enlace está roto, o la página fue movida. Volvé al
            inicio o explorá los proyectos.
          </p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
            <Link href="/" className={CTA_CLASS}>
              Volver al inicio <span aria-hidden="true">→</span>
            </Link>
            <Link href="/work" className={CTA_CLASS}>
              Ver los proyectos <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Stack>
      </Container>
    </div>
  );
}
