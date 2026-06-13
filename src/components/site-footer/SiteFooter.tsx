import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const { email, name, role, social } = SITE_CONFIG;
  const socials = [
    { key: "instagram" as const, label: "Instagram", ...social.instagram },
    { key: "vimeo" as const, label: "Vimeo", ...social.vimeo },
    { key: "linkedin" as const, label: "LinkedIn", ...social.linkedin },
  ].filter((s) => s.url.length > 0);

  return (
    <footer className="border-t border-border mt-24">
      <Container size="default">
        <Stack direction="column" gap="8" as="div" className="py-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wide text-text-muted">
                Escribime
              </span>
              {email.length > 0 && (
                <a
                  href={`mailto:${email}`}
                  className="text-2xl font-medium text-text hover:text-accent transition-colors duration-base ease-out"
                >
                  {email}
                </a>
              )}
            </div>
            <Stack
              direction="row"
              gap="6"
              align="center"
              justify="end"
              as="ul"
              className="list-none p-0"
            >
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-text-muted hover:text-text transition-colors duration-base ease-out"
                    aria-label={`${s.label} — ${s.handle}`}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </Stack>
          </div>
          <hr className="border-border" />
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <span className="text-xs text-text-subtle">
              © <span data-testid="footer-year">{year}</span> {name}
            </span>
            <span className="text-xs text-text-subtle">{role}</span>
          </div>
        </Stack>
      </Container>
    </footer>
  );
}
