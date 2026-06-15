import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header/SiteHeader";
import { SITE_CONFIG } from "@/lib/site-config";

const mockedUsePathname = vi.mocked(usePathname);

describe("<SiteHeader>", () => {
  beforeEach(() => {
    mockedUsePathname.mockReturnValue("/");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    mockedUsePathname.mockReset();
    document.body.style.overflow = "";
  });

  it("renders a header landmark with a primary nav and three links", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
    const primaryNav = screen.getByRole("navigation", { name: /principal/i });
    expect(primaryNav).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Trabajo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sobre mí" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Contacto" })).toBeInTheDocument();
  });

  it("applies aria-current='page' to Work link when pathname is /work", () => {
    mockedUsePathname.mockReturnValue("/work");
    render(<SiteHeader />);

    const workLink = screen.getByRole("link", { name: "Trabajo" });
    const aboutLink = screen.getByRole("link", { name: "Sobre mí" });
    const contactLink = screen.getByRole("link", { name: "Contacto" });

    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(aboutLink).not.toHaveAttribute("aria-current");
    expect(contactLink).not.toHaveAttribute("aria-current");
  });

  it("applies aria-current='page' to Work link when pathname is /work/some-slug", () => {
    mockedUsePathname.mockReturnValue("/work/luminor-ad");
    render(<SiteHeader />);

    const workLink = screen.getByRole("link", { name: "Trabajo" });
    expect(workLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Sobre mí" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Contacto" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("does not apply aria-current to inactive links when on /", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Trabajo" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Sobre mí" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Contacto" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("renders a hamburger button with aria-expanded='false' by default", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const button = screen.getByRole("button", { name: /abrir menú de navegación/i });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls");
  });

  it("opens the mobile panel and updates aria-expanded to 'true' on hamburger click", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const button = screen.getByRole("button", { name: /abrir menú de navegación/i });
    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", {
      name: /navegación principal móvil/i,
    });
    expect(dialog).toBeInTheDocument();
    // panel contains nav links
    const dialogLinks = dialog.querySelectorAll("a");
    expect(dialogLinks.length).toBe(3);
  });

  it("closes the panel and restores focus to the hamburger when pressing Escape", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const button = screen.getByRole("button", {
      name: /abrir menú de navegación/i,
    });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("dialog", { name: /navegación principal móvil/i }),
    ).not.toBeInTheDocument();
    expect(document.activeElement).toBe(button);
  });

  it("closes the panel when clicking a nav link inside it", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const button = screen.getByRole("button", {
      name: /abrir menú de navegación/i,
    });
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog", {
      name: /navegación principal móvil/i,
    });
    const workLinkInPanel = dialog.querySelector('a[href="/work"]');
    expect(workLinkInPanel).not.toBeNull();
    fireEvent.click(workLinkInPanel as Element);

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("dialog", { name: /navegación principal móvil/i }),
    ).not.toBeInTheDocument();
  });

  it("renders an aria-hidden svg logo inside the brand link to /", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const banner = screen.getByRole("banner");
    const svg = banner.querySelector('a[href="/"] svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps the Oliver Visuals wordmark visible next to the logo", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    const banner = screen.getByRole("banner");
    const brandLink = banner.querySelector('a[href="/"]') as HTMLElement;
    expect(brandLink).not.toBeNull();
    const wordmark = within(brandLink).getByText(SITE_CONFIG.name, {
      selector: "span",
    });
    expect(wordmark).toBeInTheDocument();
  });

  it("reads identity strings from SITE_CONFIG (no hardcoded social URLs)", () => {
    mockedUsePathname.mockReturnValue("/");
    render(<SiteHeader />);

    expect(screen.getAllByText(SITE_CONFIG.name).length).toBeGreaterThan(0);
    for (const item of SITE_CONFIG.nav) {
      const links = screen.getAllByRole("link", { name: item.label });
      // at least one link with the exact href from the config
      const matched = links.some((a) => a.getAttribute("href") === item.href);
      expect(matched).toBe(true);
    }
  });
});
