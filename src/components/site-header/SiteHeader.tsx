import Link from "next/link";
import { Container } from "@/components/Container";
import { SITE_CONFIG } from "@/lib/site-config";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <Container size="default">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="font-body text-sm font-medium tracking-wide text-text"
            aria-label={`${SITE_CONFIG.name} — Inicio`}
          >
            {SITE_CONFIG.name}
          </Link>
          <SiteNav items={SITE_CONFIG.nav} />
        </div>
      </Container>
    </header>
  );
}
