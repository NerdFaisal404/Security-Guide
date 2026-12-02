"use client";

import { useEffect, type ReactNode } from "react";
import { Check } from "lucide-react";
import type { Tone } from "@/content/types";
import { cn } from "@/lib/utils";

export interface LabProps {
  onComplete: () => void;
}

export function useCompleteWhen(done: boolean, onComplete: () => void) {
  useEffect(() => {
    if (done) onComplete();
  }, [done, onComplete]);
}

export function Missions({ items }: { items: { label: string; done: boolean }[] }) {
  return (
    <ol className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted/50 p-3">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm leading-snug">
          <span
            className={cn(
              "mt-px flex size-4.5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
              item.done
                ? "border-safe bg-safe text-white"
                : "border-line-strong bg-card text-muted-foreground",
            )}
          >
            {item.done ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : i + 1}
          </span>
          <span className={cn(item.done && "text-muted-foreground line-through decoration-safe/60")}>
            {item.label}
            {item.done && <span className="sr-only"> (done)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

const NOTE_TONE: Record<Tone, string> = {
  info: "border-info/40 bg-info-soft",
  safe: "border-safe/50 bg-safe-soft",
  danger: "border-danger/50 bg-danger-soft",
  warn: "border-warn/50 bg-warn-soft",
  muted: "border-border bg-muted/60",
};

export function Note({
  tone = "muted",
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("rounded-lg border px-3 py-2.5 text-sm leading-relaxed", NOTE_TONE[tone], className)}
      aria-live="polite"
    >
      {title && <p className="mb-0.5 font-semibold">{title}</p>}
      {children}
    </div>
  );
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <pre
      className={cn(
        "overflow-x-auto rounded-lg border border-primary/20 bg-primary px-3 py-2.5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-primary-foreground [overflow-wrap:anywhere]",
        className,
      )}
    >
      {children}
    </pre>
  );
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
    >
      {children}
    </label>
  );
}
