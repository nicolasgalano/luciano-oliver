import { describe, it, expect } from "vitest";
import { SITE_CONFIG } from "@/lib/site-config";

describe("SITE_CONFIG", () => {
  it("exports nav with exactly three items in order Trabajo, Sobre mí, Contacto", () => {
    expect(SITE_CONFIG.nav).toHaveLength(3);
    expect(SITE_CONFIG.nav[0]).toEqual({ label: "Trabajo", href: "/work" });
    expect(SITE_CONFIG.nav[1]).toEqual({ label: "Sobre mí", href: "/about" });
    expect(SITE_CONFIG.nav[2]).toEqual({ label: "Contacto", href: "/contact" });
  });

  it("exports a non-empty email string", () => {
    expect(typeof SITE_CONFIG.email).toBe("string");
    expect(SITE_CONFIG.email.length).toBeGreaterThan(0);
  });

  it("exports instagram, vimeo, linkedin social entries with non-empty url", () => {
    expect(SITE_CONFIG.social.instagram.url.length).toBeGreaterThan(0);
    expect(SITE_CONFIG.social.vimeo.url.length).toBeGreaterThan(0);
    expect(SITE_CONFIG.social.linkedin.url.length).toBeGreaterThan(0);
  });

  it("exports a non-empty name and role", () => {
    expect(SITE_CONFIG.name.length).toBeGreaterThan(0);
    expect(SITE_CONFIG.role.length).toBeGreaterThan(0);
  });

  it("exports the brand name as 'Oliver Visuals' (R1)", () => {
    expect(SITE_CONFIG.name).toBe("Oliver Visuals");
  });

  it("exports founderName as 'Luciano Oliver' (R3)", () => {
    expect(SITE_CONFIG.founderName).toBe("Luciano Oliver");
  });
});
