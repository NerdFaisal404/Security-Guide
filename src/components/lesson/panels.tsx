"use client";

import { ExternalLink } from "lucide-react";
import type { Lesson } from "@/content/types";
import { cn } from "@/lib/utils";

export function OverviewPanel({ lesson }: { lesson: Lesson }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
        {lesson.overview.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      <section>
        <h3 className="display text-lg text-primary">Remember</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {lesson.takeaways.map((takeaway, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-safe" aria-hidden="true" />
              {takeaway}
            </li>
          ))}
        </ul>
      </section>

      {lesson.room && (
        <p className="rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-sm leading-relaxed">
          <span className="font-semibold">More practice: </span>
          this lesson covers the same ground as the TryHackMe room “{lesson.room}”. Find it under{" "}
          <a
            href="https://tryhackme.com/hacktivities"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-info underline decoration-info/40 underline-offset-3 hover:decoration-info"
          >
            Learn on TryHackMe
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      )}

      {lesson.resources.length > 0 && (
        <section>
          <h3 className="display text-lg text-primary">Go deeper</h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {lesson.resources.map((resource) => (
              <li key={resource.url}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 text-sm font-medium text-info underline decoration-info/40 underline-offset-3 hover:decoration-info"
                >
                  {resource.label}
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

interface PartsPanelProps {
  lesson: Lesson;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}

export function PartsPanel({ lesson, selected, onSelect, onHover }: PartsPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 text-sm text-muted-foreground">
          Everyone and everything in the diagram. Point at one to find it on the stage.
        </p>
        <ul className="flex flex-col gap-1.5">
          {lesson.actors.map((actor) => {
            const active = selected === actor.id;
            return (
              <li key={actor.id}>
                <button
                  type="button"
                  id={`part-${actor.id}`}
                  aria-pressed={active}
                  onClick={() => onSelect(active ? null : actor.id)}
                  onMouseEnter={() => onHover(actor.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(actor.id)}
                  onBlur={() => onHover(null)}
                  className={cn(
                    "w-full scroll-mt-24 cursor-pointer rounded-lg border bg-card px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active ? "border-primary shadow-[inset_3px_0_0_var(--primary)]" : "border-border hover:border-line-strong",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        actor.hostile ? "bg-danger" : "bg-primary",
                      )}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold">{actor.name}</span>
                    {actor.hostile && (
                      <span className="rounded bg-danger-soft px-1.5 py-px text-[10px] font-semibold tracking-wide text-danger uppercase">
                        hostile
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                    {actor.role}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <section>
        <h3 className="display text-lg text-primary">Words to know</h3>
        <dl className="mt-2 flex flex-col gap-2.5">
          {lesson.terms.map((item) => (
            <div key={item.term}>
              <dt className="text-sm font-semibold">{item.term}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{item.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

interface StepsPanelProps {
  lesson: Lesson;
  stepIndex: number;
  onJump: (index: number) => void;
}

export function StepsPanel({ lesson, stepIndex, onJump }: StepsPanelProps) {
  return (
    <ol className="flex flex-col gap-1.5">
      {lesson.steps.map((step, i) => {
        const current = i === stepIndex;
        return (
          <li key={i}>
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-current={current ? "step" : undefined}
              className={cn(
                "flex w-full cursor-pointer gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                current
                  ? "border-primary bg-card shadow-[inset_3px_0_0_var(--primary)]"
                  : "border-transparent hover:border-border hover:bg-card",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold",
                  current
                    ? "bg-primary text-primary-foreground"
                    : i < stepIndex
                      ? "bg-safe-soft text-safe"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-snug font-semibold">{step.title}</span>
                <span
                  className={cn(
                    "mt-0.5 block text-sm leading-relaxed text-muted-foreground",
                    !current && "line-clamp-2",
                  )}
                >
                  {step.body}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
