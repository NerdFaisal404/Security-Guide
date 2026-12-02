"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const SPEEDS = [1, 1.5, 0.75] as const;

interface PlaybackConsoleProps {
  stepCount: number;
  stepIndex: number;
  stepTitles: string[];
  playing: boolean;
  /** Seconds the current step stays up while playing. */
  stepSeconds: number;
  /** Changes whenever the current step's timer restarts. */
  timerKey: string;
  speed: number;
  onToggle: () => void;
  onJump: (index: number) => void;
  onRestart: () => void;
  onSpeed: () => void;
}

export function PlaybackConsole({
  stepCount,
  stepIndex,
  stepTitles,
  playing,
  stepSeconds,
  timerKey,
  speed,
  onToggle,
  onJump,
  onRestart,
  onSpeed,
}: PlaybackConsoleProps) {
  const atEnd = stepIndex === stepCount - 1;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/90 p-3 shadow-sm">
      <div className="flex items-center gap-1" role="group" aria-label="Steps">
        {Array.from({ length: stepCount }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onJump(i)}
            aria-label={`Step ${i + 1}: ${stepTitles[i]}`}
            aria-current={i === stepIndex ? "step" : undefined}
            title={stepTitles[i]}
            className="group relative h-6 flex-1 cursor-pointer outline-none"
          >
            <span
              className={cn(
                "absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full transition-colors group-hover:h-2.5 group-focus-visible:ring-2 group-focus-visible:ring-ring",
                i < stepIndex ? "bg-primary" : "bg-muted",
                i === stepIndex && !playing && "bg-primary",
              )}
            >
              {i === stepIndex && playing && (
                <span
                  key={timerKey}
                  className="absolute inset-0 origin-left bg-primary"
                  style={{ animation: `segment-fill ${stepSeconds}s linear forwards` }}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => onJump(stepIndex - 1)}
          disabled={stepIndex === 0}
          aria-label="Previous step"
        >
          <ChevronLeft />
        </Button>
        <Button size="lg" onClick={onToggle} className="min-w-24 px-4">
          {playing ? <Pause data-icon="inline-start" /> : <Play data-icon="inline-start" />}
          {playing ? "Pause" : atEnd ? "Replay" : "Play"}
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          onClick={() => onJump(stepIndex + 1)}
          disabled={atEnd}
          aria-label="Next step"
        >
          <ChevronRight />
        </Button>

        <span className="ml-1 text-sm font-medium text-muted-foreground tabular-nums">
          Step {stepIndex + 1}
          <span className="text-muted-foreground/70"> / {stepCount}</span>
        </span>

        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="lg"
            onClick={onSpeed}
            aria-label={`Playback speed ${speed}×. Change speed`}
            className="font-mono tabular-nums"
          >
            {speed}×
          </Button>
          <Button variant="ghost" size="icon-lg" onClick={onRestart} aria-label="Replay this step">
            <RotateCcw />
          </Button>
        </div>
      </div>
    </div>
  );
}
