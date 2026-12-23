"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { MOTION_OK } from "@/lib/motion-tokens";
import { Photo } from "./photo";

type Props = {
  videoKey: string;
  /** The still shown first: the video's own first frame */
  posterKey: string;
  locale: Locale;
  sizes: string;
  text: { pause: string; play: string };
  className?: string;
};

/** Plays once at least this much of it is on screen */
const VISIBLE = 0.25;

/**
 * A silent food video over its still. The still shows first, and stays when JavaScript is off,
 * when the visitor saves data or reduces motion. Otherwise the video loads only when it comes on
 * screen, plays only while it is visible, fades in once it really plays, and can be paused.
 */
export function FoodVideo({ videoKey, posterKey, locale, sizes, text, className = "" }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const slot = getMedia(videoKey);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (!connection?.saveData && window.matchMedia(MOTION_OK).matches) setAllowed(true);
  }, []);

  useEffect(() => {
    const box = frame.current;
    const clip = video.current;
    if (!allowed || !box || !clip) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !pausedRef.current) void clip.play().catch(() => {});
        else clip.pause();
      },
      { threshold: VISIBLE },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [allowed]);

  const toggle = () => {
    const clip = video.current;
    if (!clip) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    if (pausedRef.current) clip.pause();
    else void clip.play().catch(() => {});
  };

  return (
    <div ref={frame} className={`overflow-hidden ${className}`}>
      <Photo
        mediaKey={posterKey}
        locale={locale}
        sizes={sizes}
        aspect="fill"
        backdrop="nuit"
        className="absolute inset-0"
      />
      {allowed && slot.file && (
        // Silent and described by the still beneath it, so it is hidden from screen readers
        <div aria-hidden="true" className="absolute inset-0">
          <video
            ref={video}
            muted
            playsInline
            loop
            preload="none"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            className={`size-full object-cover transition-opacity duration-700 ease-table ${
              playing ? "opacity-100" : "opacity-0"
            }`}
          >
            <source src={slot.file} type="video/mp4" />
          </video>
        </div>
      )}
      {allowed && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? text.play : text.pause}
          className="absolute right-4 bottom-4 flex size-11 items-center justify-center rounded-control bg-nuit/70 text-nappe transition-colors duration-150 ease-table hover:bg-nuit"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            {paused ? (
              <path d="M8 5.5v13l10.5-6.5z" />
            ) : (
              <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
            )}
          </svg>
        </button>
      )}
    </div>
  );
}
