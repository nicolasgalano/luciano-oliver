import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import { SiteFooter } from "@/components/site-footer/SiteFooter";
import { SITE_CONFIG } from "@/lib/site-config";

describe("<SiteFooter>", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders a footer landmark", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders the current year inside the credit line", () => {
    render(<SiteFooter />);
    const expected = String(new Date().getFullYear());
    expect(screen.getByTestId("footer-year").textContent).toBe(expected);
  });

  it("renders the author name in the credit line", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toContain(SITE_CONFIG.name);
  });

  it("renders a mailto link to SITE_CONFIG.email", () => {
    render(<SiteFooter />);
    const link = screen.getByRole("link", { name: SITE_CONFIG.email });
    expect(link).toHaveAttribute("href", `mailto:${SITE_CONFIG.email}`);
  });

  it("renders three external social links with correct rel and target", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");

    const cases: ReadonlyArray<{ label: string; url: string }> = [
      { label: "Instagram", url: SITE_CONFIG.social.instagram.url },
      { label: "Vimeo", url: SITE_CONFIG.social.vimeo.url },
      { label: "LinkedIn", url: SITE_CONFIG.social.linkedin.url },
    ];

    for (const { label, url } of cases) {
      const link = within(footer).getByRole("link", {
        name: new RegExp(`^${label}`, "i"),
      });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("renders the role text in the footer", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toContain(SITE_CONFIG.role);
  });

  it("renders 'Escribime' heading in the contact block", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toContain("Escribime");
  });
});
