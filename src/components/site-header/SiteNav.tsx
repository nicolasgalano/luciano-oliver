"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { SiteNavItem } from "@/lib/site-config";
import { HamburgerIcon, CloseIcon } from "./HamburgerIcon";

type SiteNavProps = {
  items: ReadonlyArray<SiteNavItem>;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNav({ items }: SiteNavProps) {
  const pathname = usePathname() ?? "/";
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const triggerButton = buttonRef.current;
    const firstLink = panelRef.current?.querySelector<HTMLAnchorElement>("a");
    firstLink?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        "a, button, [tabindex]:not([tabindex='-1'])",
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerButton?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <nav
        aria-label="Principal"
        className="hidden md:flex md:items-center md:gap-8"
      >
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              {...(active ? { "aria-current": "page" } : {})}
              data-active={active ? "true" : "false"}
              className={[
                "text-sm transition-colors duration-base ease-out",
                active
                  ? "text-text font-semibold underline underline-offset-8 decoration-1 decoration-accent"
                  : "text-text-muted hover:text-text font-medium",
              ].join(" ")}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        ref={buttonRef}
        type="button"
        aria-label="Abrir menú de navegación"
        aria-expanded={isOpen ? "true" : "false"}
        aria-controls={panelId}
        onClick={() => setIsOpen(true)}
        className="md:hidden text-text-muted hover:text-text"
      >
        <HamburgerIcon />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Navegación principal móvil"
          className="fixed inset-0 z-50 md:hidden"
          /* token-bridge: Tailwind 3.4 no acepta /alpha sobre bg-[color:var(...)]; usamos color-mix preservando tokens */
          style={{
            backgroundColor:
              "color-mix(in oklch, var(--color-bg) 95%, transparent)",
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-end px-4">
              <button
                type="button"
                aria-label="Cerrar menú de navegación"
                onClick={() => setIsOpen(false)}
                className="text-text-muted hover:text-text"
              >
                <CloseIcon />
              </button>
            </div>
            <nav
              aria-label="Principal móvil"
              className="flex flex-1 flex-col items-center justify-center gap-6"
            >
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    {...(active ? { "aria-current": "page" } : {})}
                    onClick={() => setIsOpen(false)}
                    className={[
                      "text-3xl transition-colors duration-base ease-out",
                      active
                        ? "text-text font-semibold underline underline-offset-8 decoration-1 decoration-accent"
                        : "text-text-muted hover:text-text font-medium",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
