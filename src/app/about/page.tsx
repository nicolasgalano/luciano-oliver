import type { Metadata } from "next";
import Image from "next/image";

import { Container } from "@/components/Container";
import { Stack } from "@/components/Stack";
import { ClientsList } from "@/components/about/ClientsList";
import { ToolsGrid } from "@/components/about/ToolsGrid";
import { getAboutContent } from "@/lib/content";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const { name, summary } = getAboutContent();
  const title = `Sobre ${name}`;
  return {
    title,
    description: summary,
    alternates: {
      canonical: "/about",
    },
    openGraph: {
      url: "/about",
      title: "Sobre Luciano Oliver — Oliver Visuals",
      description: summary,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: "Sobre Luciano Oliver — Oliver Visuals",
      description: summary,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export default function AboutPage() {
  const { name, role, photo, photoAlt, body, tools, clients } =
    getAboutContent();

  const paragraphs = body
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div id="main-content">
      <Container size="default" className="mt-12 md:mt-16 pb-16 md:pb-24">
        <Stack gap="16">
          <section aria-label="Sobre mí">
            <div className="flex flex-col md:flex-row gap-10 items-start">
              <div className="flex-shrink-0">
                <Image
                  src={photo}
                  alt={photoAlt}
                  width={240}
                  height={300}
                  className="rounded-xl object-cover"
                  priority
                />
              </div>
              <Stack gap="6">
                <hgroup>
                  <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-text">
                    {name}
                  </h1>
                  <p className="font-body text-base md:text-lg font-medium text-text-muted mt-2">
                    {role}
                  </p>
                </hgroup>
                <Stack gap="4">
                  {paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="font-body text-base md:text-lg text-text-muted leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </Stack>
              </Stack>
            </div>
          </section>

          {tools.length > 0 && (
            <section aria-label="Herramientas">
              <h2 className="font-display text-2xl md:text-3xl font-medium tracking-tight text-text">
                Herramientas
              </h2>
              <ToolsGrid tools={tools} />
            </section>
          )}

          {clients.length > 0 && (
            <section aria-label="Clientes">
              <h2 className="font-display text-2xl md:text-3xl font-medium tracking-tight text-text">
                Clientes
              </h2>
              <ClientsList clients={clients} />
            </section>
          )}
        </Stack>
      </Container>
    </div>
  );
}
