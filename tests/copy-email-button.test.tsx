import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import { CopyEmailButton } from "@/components/contact/CopyEmailButton";

type ClipboardLike = {
  writeText: (text: string) => Promise<void>;
};

function setClipboard(value: ClipboardLike | undefined): void {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    writable: true,
    value,
  });
}

describe("<CopyEmailButton>", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    setClipboard(undefined);
  });

  describe("happy path", () => {
    let writeText: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      writeText = vi.fn().mockResolvedValue(undefined);
      setClipboard({ writeText });
    });

    it("renders a <button type='button'> with the accessible name 'Copiar email'", () => {
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });
      expect(button.tagName).toBe("BUTTON");
      expect(button.getAttribute("type")).toBe("button");
    });

    it("invokes navigator.clipboard.writeText exactly once with the email prop on click", async () => {
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });
      fireEvent.click(button);
      await waitFor(() => {
        expect(writeText).toHaveBeenCalledTimes(1);
      });
      expect(writeText).toHaveBeenCalledWith("hello@example.com");
    });

    it("renders '¡Copiado!' inside an aria-live='polite' status container after click", async () => {
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });
      fireEvent.click(button);
      const feedback = await screen.findByText(/¡copiado!/i);
      const live = feedback.closest("[aria-live]");
      expect(live).not.toBeNull();
      expect(live?.getAttribute("aria-live")).toBe("polite");
      expect(live?.getAttribute("role")).toBe("status");
      expect(live?.getAttribute("aria-atomic")).toBe("true");
    });
  });

  describe("timer behavior", () => {
    let writeText: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      vi.useFakeTimers();
      writeText = vi.fn().mockResolvedValue(undefined);
      setClipboard({ writeText });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("removes '¡Copiado!' from the DOM after 2000 ms", async () => {
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });

      await act(async () => {
        fireEvent.click(button);
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(screen.getByText(/¡copiado!/i)).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(screen.queryByText(/¡copiado!/i)).toBeNull();
    });

    it("restarts the timer on subsequent clicks and keeps the button label stable", async () => {
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });

      await act(async () => {
        fireEvent.click(button);
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(screen.getByText(/¡copiado!/i)).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(screen.getByText(/¡copiado!/i)).toBeInTheDocument();

      await act(async () => {
        fireEvent.click(button);
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(screen.getByText(/¡copiado!/i)).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1500);
      });
      expect(screen.getByText(/¡copiado!/i)).toBeInTheDocument();
      expect(button.textContent).toBe("Copiar email");

      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(screen.queryByText(/¡copiado!/i)).toBeNull();
      expect(button.textContent).toBe("Copiar email");
    });
  });

  describe("fallback when clipboard is unavailable", () => {
    it("renders the fallback message inside the aria-live container when navigator.clipboard is undefined", async () => {
      setClipboard(undefined);
      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });

      expect(() => fireEvent.click(button)).not.toThrow();

      const feedback = await screen.findByText(
        /seleccion[áa] el email y copialo a mano/i,
      );
      expect(feedback.textContent).toBe(
        "Tu navegador no permite copiar automáticamente. Seleccioná el email y copialo a mano.",
      );
      const live = feedback.closest("[aria-live]");
      expect(live?.getAttribute("aria-live")).toBe("polite");
    });

    it("renders the fallback message when navigator.clipboard.writeText rejects", async () => {
      const writeText = vi
        .fn()
        .mockRejectedValue(new Error("clipboard-blocked"));
      setClipboard({ writeText });

      render(<CopyEmailButton email="hello@example.com" />);
      const button = screen.getByRole("button", { name: "Copiar email" });

      expect(() => fireEvent.click(button)).not.toThrow();

      const feedback = await screen.findByText(
        /seleccion[áa] el email y copialo a mano/i,
      );
      expect(writeText).toHaveBeenCalledTimes(1);
      const live = feedback.closest("[aria-live]");
      expect(live?.getAttribute("aria-live")).toBe("polite");
    });
  });
});
