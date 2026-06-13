import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { VideoEmbed } from "@/components/video-embed/VideoEmbed";

type MatchMediaMock = (query: string) => MediaQueryList;

function installMatchMedia(matchesReducedMotion: boolean): void {
  const factory: MatchMediaMock = (query) => {
    const matches = query.includes("prefers-reduced-motion")
      ? matchesReducedMotion
      : false;
    const list: MediaQueryList = {
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn().mockReturnValue(true),
    };
    return list;
  };

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: factory,
  });
}

describe("<VideoEmbed>", () => {
  beforeEach(() => {
    installMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders a YouTube iframe with privacy-enhanced src for the given videoId", () => {
    const { container } = render(
      <VideoEmbed provider="youtube" videoId="abc123" title="Test" />,
    );
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abc123\?/);
    expect(src).toContain("rel=0");
    expect(src).toContain("modestbranding=1");
    expect(src).not.toContain("autoplay=1");
  });

  it("renders a Vimeo iframe with dnt=1 for the given videoId", () => {
    const { container } = render(
      <VideoEmbed provider="vimeo" videoId="123456" title="Test" />,
    );
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toMatch(/^https:\/\/player\.vimeo\.com\/video\/123456\?/);
    expect(src).toContain("dnt=1");
    expect(src).not.toContain("autoplay=1");
  });

  it("includes autoplay=1, mute=1, loop=1 and playlist=<id> on a YouTube embed when autoplay+loop+muted are set", () => {
    installMatchMedia(false);
    const { container } = render(
      <VideoEmbed
        provider="youtube"
        videoId="xyz789"
        title="Test"
        autoplay
        loop
        muted
      />,
    );
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toContain("autoplay=1");
    expect(src).toContain("mute=1");
    expect(src).toContain("loop=1");
    expect(src).toContain("playlist=xyz789");
  });

  it("includes autoplay=1, muted=1, loop=1 on a Vimeo embed when autoplay+loop+muted are set", () => {
    installMatchMedia(false);
    const { container } = render(
      <VideoEmbed
        provider="vimeo"
        videoId="654321"
        title="Test"
        autoplay
        loop
        muted
      />,
    );
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toContain("autoplay=1");
    expect(src).toContain("muted=1");
    expect(src).toContain("loop=1");
    expect(src).toContain("dnt=1");
  });

  it("does not render the iframe on first paint when prefers-reduced-motion is set, shows a play button instead", () => {
    installMatchMedia(true);
    const { container } = render(
      <VideoEmbed
        provider="youtube"
        videoId="abc123"
        title="Showreel"
        autoplay
      />,
    );
    expect(container.querySelector("iframe")).toBeNull();
    const button = screen.getByRole("button", { name: /reproducir showreel/i });
    expect(button).toBeInTheDocument();
  });

  it("swaps the poster for the iframe when the play button is clicked under prefers-reduced-motion", () => {
    installMatchMedia(true);
    const { container } = render(
      <VideoEmbed
        provider="youtube"
        videoId="abc123"
        title="Showreel"
        autoplay
      />,
    );
    const button = screen.getByRole("button", { name: /reproducir/i });
    fireEvent.click(button);

    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = iframe!.getAttribute("src") ?? "";
    expect(src).toContain("autoplay=1");
  });
});
