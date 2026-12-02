"use client";

import Link from "next/link";
import { ArrowRight, Check, Clock, FlaskConical } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { chapters, lessonRefs } from "@/content";
import { isComplete, PARTS, partsDone, resetProgress, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** The lesson to send a returning learner to: the first one not yet complete. */
function useNextLesson() {
  const progress = useProgress();
  const started = Object.keys(progress.lessons).length > 0 || Boolean(progress.last);
  const next =
    lessonRefs.find((ref) => !isComplete(progress.lessons[ref.lesson.slug])) ?? lessonRefs[0];
  const allDone = lessonRefs.every((ref) => isComplete(progress.lessons[ref.lesson.slug]));
  return { next, started, allDone };
}

export function ContinueButton() {
  const { next, started, allDone } = useNextLesson();
  return (
    <Link
      href={`/learn/${next.lesson.slug}`}
      className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}
    >
      {allDone
        ? "Review from the start"
        : started
          ? `Continue: ${next.number} ${next.lesson.title}`
          : "Start with lesson 1.1"}
      <ArrowRight data-icon="inline-end" />
    </Link>
  );
}

export function Roadmap() {
  const progress = useProgress();
  const { next } = useNextLesson();
  const anyProgress = Object.keys(progress.lessons).length > 0;

  return (
    <div className="flex flex-col gap-10">
      {chapters.map((chapter, c) => {
        const done = chapter.lessons.filter((lesson) => isComplete(progress.lessons[lesson.slug])).length;
        return (
          <section key={chapter.id} id={chapter.id} className="scroll-mt-20">
            <div className="flex items-end gap-3 border-b-2 border-primary pb-2">
              <span className="display flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-2xl text-primary-foreground">
                {c + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="display text-3xl">{chapter.title}</h3>
                <p className="text-sm text-muted-foreground">{chapter.blurb}</p>
              </div>
              <span className="shrink-0 pb-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                {done}/{chapter.lessons.length} done
              </span>
            </div>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {chapter.lessons.map((lesson, l) => {
                const state = progress.lessons[lesson.slug];
                const complete = isComplete(state);
                const count = partsDone(state);
                const upNext = next.lesson.slug === lesson.slug && !complete;
                return (
                  <li key={lesson.slug}>
                    <Link
                      href={`/learn/${lesson.slug}`}
                      className={cn(
                        "group flex h-full flex-col rounded-xl border bg-card p-4 transition-all outline-none hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-14px_rgb(26_36_51/0.5)] focus-visible:ring-3 focus-visible:ring-ring/50",
                        complete
                          ? "border-safe/50"
                          : upNext
                            ? "border-primary shadow-[0_2px_0_var(--primary)]"
                            : "border-border hover:border-line-strong",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "flex h-6 min-w-9 items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold",
                            complete ? "bg-safe text-white" : "bg-muted text-muted-foreground",
                          )}
                        >
                          {complete ? (
                            <Check className="size-3.5" strokeWidth={3} aria-label="complete" />
                          ) : (
                            `${c + 1}.${l + 1}`
                          )}
                        </span>
                        {upNext && (
                          <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary-foreground uppercase">
                            Up next
                          </span>
                        )}
                        <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" aria-hidden="true" />
                          {lesson.minutes} min
                        </span>
                      </div>

                      <h4 className="display mt-3 text-[1.6rem] text-balance">{lesson.title}</h4>
                      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {lesson.summary}
                      </p>

                      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-foreground/80">
                        <FlaskConical className="size-3.5 shrink-0 text-info" aria-hidden="true" />
                        Lab: {lesson.lab.title}
                      </p>

                      <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
                        <span
                          className="flex gap-1"
                          role="img"
                          aria-label={`${count} of ${PARTS.length} parts done`}
                        >
                          {PARTS.map((part) => (
                            <span
                              key={part}
                              className={cn(
                                "h-1.5 w-6 rounded-full",
                                state?.[part] ? "bg-safe" : "bg-muted",
                              )}
                            />
                          ))}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {complete ? "Complete" : count > 0 ? "In progress" : `${lesson.steps.length} steps`}
                        </span>
                        <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary">
                          {complete ? "Review" : count > 0 ? "Continue" : "Play"}
                          <ArrowRight
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {anyProgress && (
        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => {
              if (window.confirm("Clear your progress on every lesson in this browser?")) {
                resetProgress();
              }
            }}
          >
            Reset my progress
          </Button>
        </div>
      )}
    </div>
  );
}
