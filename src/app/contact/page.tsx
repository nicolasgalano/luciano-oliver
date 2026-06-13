import type { Metadata } from "next";

import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { CopyEmailButton } from "@/components/contact/CopyEmailButton";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/site-config";

export function generateMetadata(): Metadata {
  const description = `Escribime a ${SITE_CONFIG.email} o encontrame en Instagram, Vimeo y LinkedIn.`;
  return {
    title: "Contacto — Oliver Visuals",
    description,
    alternates: {
      canonical: "/contact",
    },
    openGraph: {
      url: "/contact",
      title: "Contacto — Oliver Visuals",
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: "Contacto — Oliver Visuals",
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export default function ContactPage() {
  const { email, social } = SITE_CONFIG;
  const socials = [
    { key: "instagram" as const, label: "Instagram", ...social.instagram },
    { key: "vimeo" as const, label: "Vimeo", ...social.vimeo },
    { key: "linkedin" as const, label: "LinkedIn", ...social.linkedin },
  ];

  return (
    <div id="main-content">
      <Container size="default" className="mt-12 md:mt-16 pb-16 md:pb-24">
        <Stack gap="12">
          <section aria-label="Contacto">
            <Stack gap="6">
              <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
                Escribime
              </h1>
              <a
                href={`mailto:${email}`}
                className="font-display text-3xl md:text-5xl font-medium text-text hover:text-accent transition-colors duration-base ease-out break-words"
              >
                {email}
              </a>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
                <CopyEmailButton email={email} />
              </div>
            </Stack>
          </section>

          <section aria-label="Redes sociales">
            <Stack gap="4">
              <span className="text-xs uppercase tracking-wide text-text-muted">
                También en
              </span>
              <ul className="flex flex-col gap-3 md:flex-row md:gap-6 list-none p-0">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} — ${s.handle}`}
                      className="text-base text-text-muted hover:text-text underline-offset-4 hover:underline transition-colors duration-base ease-out"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Stack>
          </section>
        </Stack>
      </Container>
    </div>
  );
}
