"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type VideoEmbedProps = {
  provider: "youtube" | "vimeo";
  videoId: string;
  title: string;
  thumbnail?: string;
  aspectRatio?: "16:9";
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
};

type EmbedFlags = {
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
  controls: boolean;
};

function buildYouTubeSrc(videoId: string, flags: EmbedFlags): string {
  const params = new URLSearchParams();
  params.set("rel", "0");
  params.set("modestbranding", "1");
  if (flags.autoplay) params.set("autoplay", "1");
  if (flags.muted) params.set("mute", "1");
  if (flags.loop) {
    params.set("loop", "1");
    params.set("playlist", videoId);
  }
  if (!flags.controls) params.set("controls", "0");
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

function buildVimeoSrc(videoId: string, flags: EmbedFlags): string {
  const params = new URLSearchParams();
  params.set("dnt", "1");
  if (flags.autoplay) params.set("autoplay", "1");
  if (flags.muted) params.set("muted", "1");
  if (flags.loop) params.set("loop", "1");
  if (!flags.controls) params.set("controls", "0");
  return `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
}

export function VideoEmbed({
  provider,
  videoId,
  title,
  thumbnail,
  autoplay = false,
  loop = false,
  muted = false,
  controls = true,
}: VideoEmbedProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userActivated, setUserActivated] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const shouldShowPoster = reducedMotion && !userActivated && autoplay;

  const effectiveAutoplay = userActivated
    ? autoplay
    : autoplay && !reducedMotion;

  const flags: EmbedFlags = {
    autoplay: effectiveAutoplay,
    loop,
    muted,
    controls,
  };

  const src =
    provider === "youtube"
      ? buildYouTubeSrc(videoId, flags)
      : buildVimeoSrc(videoId, flags);

  return (
    <div className="relative w-full overflow-hidden rounded-md">
      <div className="aspect-[16/9]" />
      {shouldShowPoster ? (
        <div className="absolute inset-0 flex items-center justify-center bg-surface">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              priority={false}
            />
          ) : null}
          <button
            type="button"
            aria-label={`Reproducir ${title}`}
            onClick={() => setUserActivated(true)}
            className="absolute inset-0 flex items-center justify-center text-text transition-colors duration-base ease-out"
            style={{
              backgroundColor:
                "color-mix(in oklch, var(--color-bg) 40%, transparent)",
            }}
          >
            <span
              aria-hidden="true"
              className="font-display text-4xl md:text-5xl"
            >
              ▶
            </span>
          </button>
        </div>
      ) : (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      )}
    </div>
  );
}
