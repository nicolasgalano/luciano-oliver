import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";

import ContactPage, { generateMetadata } from "@/app/contact/page";
import { SITE_CONFIG } from "@/lib/site-config";

describe("<ContactPage>", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders an h1 with the literal text 'Escribime'", () => {
    render(<ContactPage />);
    const h1 = screen.getByRole("heading", { level: 1, name: "Escribime" });
    expect(h1.textContent).toBe("Escribime");
  });

  it("renders the email from SITE_CONFIG.email visible inside an <a href='mailto:...'>", () => {
    render(<ContactPage />);
    expect(screen.getByText(SITE_CONFIG.email)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: SITE_CONFIG.email });
    expect(link).toHaveAttribute("href", `mailto:${SITE_CONFIG.email}`);
  });

  it("renders three social links with correct href, target, rel and aria-label", () => {
    const { container } = render(<ContactPage />);
    const section = container.querySelector(
      "section[aria-label='Redes sociales']",
    );
    expect(section).not.toBeNull();
    if (!section) return;

    const cases: ReadonlyArray<{ label: string; url: string; handle: string }> = [
      {
        label: "Instagram",
        url: SITE_CONFIG.social.instagram.url,
        handle: SITE_CONFIG.social.instagram.handle,
      },
      {
        label: "Vimeo",
        url: SITE_CONFIG.social.vimeo.url,
        handle: SITE_CONFIG.social.vimeo.handle,
      },
      {
        label: "LinkedIn",
        url: SITE_CONFIG.social.linkedin.url,
        handle: SITE_CONFIG.social.linkedin.handle,
      },
    ];

    const scope = within(section as HTMLElement);
    for (const { label, url, handle } of cases) {
      const link = scope.getByRole("link", {
        name: new RegExp(`^${label}`, "i"),
      });
      expect(link).toHaveAttribute("href", url);
      expect(link.textContent).toBe(label);
      expect(link.getAttribute("aria-label")).toBe(`${label} — ${handle}`);
      expect(link).toHaveAttribute("target", "_blank");
      const rel = link.getAttribute("rel") ?? "";
      expect(rel).toContain("noopener");
      expect(rel).toContain("noreferrer");
    }
  });

  it("renders a root element with id='main-content'", () => {
    const { container } = render(<ContactPage />);
    expect(container.querySelector("#main-content")).not.toBeNull();
  });

  it("generateMetadata returns title 'Contacto — Oliver Visuals' and description containing the email and a social", () => {
    const metadata = generateMetadata();
    expect(metadata.title).toBe("Contacto — Oliver Visuals");
    const description = String(metadata.description ?? "");
    expect(description.length).toBeGreaterThan(0);
    expect(description).toContain(SITE_CONFIG.email);
    expect(description.toLowerCase()).toContain("instagram");
  });
});
