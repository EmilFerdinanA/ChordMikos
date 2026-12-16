"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  parseSongContent,
  transposeChord,
  transposeContent,
} from "@/common/lib/chords";
import { ISong } from "@/service/song.type";

const MIN_TRANSPOSE = -12;
const MAX_TRANSPOSE = 12;
const MAX_SPEED = 100; // Max speed for the slider, adjust as needed
const DEFAULT_SPEED = 30; // Default speed, adjust as needed

export default function SongViewer({ song }: { song: ISong }) {
  const [transpose, setTranspose] = useState(0);
  const [speed, setSpeed] = useState(DEFAULT_SPEED); // Initialize with a default speed for the slider
  const [playing, setPlaying] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [showSpeedControl, setShowSpeedControl] = useState(false); // New state for showing/hiding speed control
  const remainder = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const content = useMemo(
    () => transposeContent(song.content, transpose),
    [song.content, transpose],
  );
  const lines = useMemo(() => parseSongContent(content), [content]);
  const currentKey = song.originalKey
    ? transposeChord(song.originalKey, transpose)
    : null;
  const transposeLabel = transpose > 0 ? `+${transpose}` : `${transpose}`;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [song.slug]);

  useEffect(() => {
    if (!playing || userInteracted) {
      remainder.current = 0;
      return;
    }

    let frame = 0;
    let last = performance.now();
    const pixelsPerSecond = speed * 0.8 + 10; // Map speed (1-100) to a range of 10.8 to 90 pixels/second

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      remainder.current += pixelsPerSecond * delta;
      const pixels = Math.floor(remainder.current);
      if (pixels >= 1) {
        remainder.current -= pixels;
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        const next = Math.min(window.scrollY + pixels, maxScroll);
        window.scrollTo(0, next);
        if (next >= maxScroll) {
          setPlaying(false);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed]);

  useEffect(() => {
    // If auto-scroll is not active, or if the user explicitly paused it, do nothing here.
    if (!playing) return;

    const handleUserScroll = (event: Event) => {
      const target = event.target;
      // Ignore interactions with control buttons to prevent immediate pause when toggling.
      if (
        target instanceof HTMLElement &&
        target.closest("button, input[type='range'], select, textarea")
      ) {
        return;
      }

      setUserInteracted(true);
      // Clear any existing timeout to prevent premature resuming
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // Set a timeout to resume auto-scroll after a short delay (e.g., 1 second)
      // if no further manual interaction occurs.
      scrollTimeoutRef.current = setTimeout(() => {
        setUserInteracted(false);
      }, 1000); // 1 second delay
    };

    window.addEventListener("wheel", handleUserScroll, { passive: true });
    window.addEventListener("touchstart", handleUserScroll, { passive: true });
    window.addEventListener("keydown", handleUserScroll);

    return () => {
      window.removeEventListener("wheel", handleUserScroll);
      window.removeEventListener("touchstart", handleUserScroll);
      window.removeEventListener("keydown", handleUserScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [playing]);

  return (
    <article className="min-w-0">
      <header className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {song.title}
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          {song.artist.name}
        </p>
        {currentKey ? (
          <p className="mt-2 font-mono text-sm text-zinc-600 dark:text-zinc-400">
            Nada dasar: {currentKey}
          </p>
        ) : null}
      </header>

      <div className="sticky top-0 z-10 border-y border-zinc-200 bg-background/95 px-4 py-2 backdrop-blur dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1" aria-label="Transpose">
            <button
              type="button"
              className="h-9 w-9 rounded-md border border-zinc-300 dark:border-zinc-700"
              disabled={transpose <= MIN_TRANSPOSE}
              onClick={() => setTranspose((value) => value - 1)}
            >
              −
            </button>
            <span className="min-w-10 text-center font-mono text-sm">
              {transposeLabel}
            </span>
            <button
              type="button"
              className="h-9 w-9 rounded-md border border-zinc-300 dark:border-zinc-700"
              disabled={transpose >= MAX_TRANSPOSE}
              onClick={() => setTranspose((value) => value + 1)}
            >
              +
            </button>
            <button
              type="button"
              className="h-9 rounded-md border border-zinc-300 px-3 text-sm dark:border-zinc-700"
              onClick={() => setTranspose(0)}
            >
              Reset
            </button>
          </div>

          <div className="flex items-center gap-1" aria-label="Auto-scroll">
            <button
              type="button"
              className="h-9 rounded-md border border-zinc-300 px-3 text-sm dark:border-zinc-700"
              onClick={() => setPlaying((value) => !value)}
            >
              {playing ? "Stop Auto-scroll" : "Start Auto-scroll"}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="h-9 rounded-md border border-zinc-300 px-3 text-sm dark:border-zinc-700"
                onClick={() => setShowSpeedControl((value) => !value)}
              >
                Speed
              </button>
              {showSpeedControl && (
                <input
                  type="range"
                  min="1"
                  max={MAX_SPEED}
                  step="1"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-24 h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto px-4 py-6">
        <div className="inline-block min-w-full font-mono text-sm leading-7 whitespace-pre">
          {lines.map((line, index) => {
            if (line.type === "blank") {
              return <div key={index}>&nbsp;</div>;
            }
            if (line.type === "section") {
              return (
                <div key={index} className="font-bold">
                  {line.text}
                </div>
              );
            }
            return <div key={index}>{line.text}</div>;
          })}
        </div>
      </div>
    </article>
  );
}
