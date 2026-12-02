"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Clock, FlaskConical } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LABS } from "@/components/labs";
import { Note } from "@/components/labs/shared";
import { findLesson, type LessonRef, lessonRefs } from "@/content";
import type { Step } from "@/content/types";
import { isComplete, markOpened, markPart, type Part, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { OverviewPanel, PartsPanel, StepsPanel } from "./panels";
import { PlaybackConsole, SPEEDS } from "./playback-console";
import { Quiz } from "./quiz";
import { Stage } from "./stage";

type TabId = "overview" | "parts" | "steps" | "lab" | "quiz";

const TABS: { id: TabId; label: string; part?: Part }[] = [
  { id: "overview", label: "Overview" },
  { id: "parts", label: "Key parts" },
  { id: "steps", label: "Steps" },
  { id: "lab", label: "Lab", part: "lab" },
  { id: "quiz", label: "Quiz", part: "quiz" },
];

/** Seconds a step stays on screen at 1× speed: its animation plus reading time. */
function stepSeconds(step: Step): number {
  const words = step.body.split(/\s+/).length;
  const animation = (step.messages?.length ?? 0) * 0.95 + 0.6;
  return animation + Math.min(16, 3 + words / 3.4);
}

const FLOW: { part: Part; label: string }[] = [
  { part: "watched", label: "Watch" },
  { part: "lab", label: "Lab" },
  { part: "quiz", label: "Quiz" },
];

const LEGEND = [
  { label: "Normal", className: "bg-info" },
  { label: "Protected", className: "bg-safe" },
  { label: "Hostile", className: "bg-danger" },
  { label: "Unreadable copy", className: "bg-[#8a8475]" },
];

export function LessonPlayer({ slug }: { slug: string }) {
  const lessonRef = findLesson(slug);
  return lessonRef ? <LessonView lessonRef={lessonRef} /> : null;
}

function LessonView({ lessonRef }: { lessonRef: LessonRef }) {
  const { lesson, chapter, number, index } = lessonRef;
  const slug = lesson.slug;
  const previous = lessonRefs[index - 1];
  const next = lessonRefs[index + 1];
  const lastStep = lesson.steps.length - 1;

  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [replay, setReplay] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const [tab, setTab] = useState<TabId>("overview");
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const reduceMotion = useReducedMotion();
  const tabsRef = useRef<HTMLDivElement>(null);
  const visited = useRef(new Set<number>());
  const progress = useProgress().lessons[slug];
  const speed = SPEEDS[speedIndex];
  const step = lesson.steps[stepIndex];
  const seconds = stepSeconds(step) / speed;
  const Lab = LABS[lesson.lab.id];

  useEffect(() => {
    markOpened(slug);
  }, [slug]);

  useEffect(() => {
    visited.current.add(stepIndex);
    if (visited.current.size === lesson.steps.length) markPart(slug, "watched");
  }, [stepIndex, lesson.steps.length, slug]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < lastStep) setStepIndex(stepIndex + 1);
      else setPlaying(false);
    }, seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, lastStep, seconds, replay, playCount]);

  const jump = useCallback(
    (target: number) => setStepIndex(Math.min(lastStep, Math.max(0, target))),
    [lastStep],
  );

  const toggle = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (stepIndex === lastStep) setStepIndex(0);
    setPlayCount((count) => count + 1);
    setPlaying(true);
  }, [playing, stepIndex, lastStep]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable="true"], [role="tablist"], [role="slider"], [role="dialog"]',
        )
      ) {
        return;
      }
      if (event.key === "ArrowRight") jump(stepIndex + 1);
      else if (event.key === "ArrowLeft") jump(stepIndex - 1);
      else if (event.key === " " && !target?.closest("button, a, label")) {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [jump, toggle, stepIndex]);

  const openTab = useCallback((id: TabId) => {
    setTab(id);
    window.requestAnimationFrame(() => {
      const element = tabsRef.current;
      if (!element) return;
      const { top } = element.getBoundingClientRect();
      if (top < 0 || top > window.innerHeight * 0.55) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  const selectFromStage = useCallback(
    (id: string) => {
      setSelected(id);
      openTab("parts");
      window.setTimeout(() => {
        document.getElementById(`part-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 80);
    },
    [openTab],
  );

  const completeLab = useCallback(() => markPart(slug, "lab"), [slug]);
  const completeQuiz = useCallback(() => markPart(slug, "quiz"), [slug]);

  const openPart = (part: Part) => {
    if (part === "watched") {
      setTab("steps");
      document.getElementById("stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      openTab(part);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 px-4 py-5 sm:px-6 lg:py-7">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            <Link href={`/#${chapter.id}`} className="hover:text-foreground hover:underline">
              {chapter.title}
            </Link>
            <span className="mx-2 text-line-strong">/</span>
            Lesson {number}
          </p>
          <h1 className="display mt-1.5 text-4xl text-balance sm:text-5xl">{lesson.title}</h1>
          <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted-foreground">
            {lesson.summary}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {lesson.minutes} min
          </span>
          {FLOW.map((item, i) => {
            const done = Boolean(progress?.[item.part]);
            return (
              <button
                key={item.part}
                type="button"
                onClick={() => openPart(item.part)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border py-1 pr-3 pl-1 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  done
                    ? "border-safe/50 bg-safe-soft text-safe"
                    : "border-border bg-card text-foreground hover:border-line-strong",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full font-mono text-[10px]",
                    done ? "bg-safe text-white" : "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3" strokeWidth={3} aria-hidden="true" /> : i + 1}
                </span>
                {item.label}
                <span className="sr-only">{done ? "(done)" : "(to do)"}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)] lg:gap-6">
        <section
          id="stage"
          aria-label="Animated walkthrough"
          className="flex scroll-mt-20 flex-col gap-3 self-start lg:[@media(min-height:900px)]:sticky lg:[@media(min-height:900px)]:top-[4.5rem]"
        >
          <Stage
            actors={lesson.actors}
            step={step}
            playKey={`${stepIndex}:${replay}`}
            speed={speed}
            highlight={hovered ?? (tab === "parts" ? selected : null)}
            onSelect={selectFromStage}
          />

          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-muted-foreground">
            {LEGEND.map((item) => (
              <li key={item.label} className="inline-flex items-center gap-1.5">
                <span className={cn("h-1 w-4 rounded-full", item.className)} aria-hidden="true" />
                {item.label}
              </li>
            ))}
            <li className="ml-auto hidden text-[11px] lg:block">
              <kbd className="rounded border border-border bg-card px-1 font-mono">←</kbd>{" "}
              <kbd className="rounded border border-border bg-card px-1 font-mono">→</kbd> step ·{" "}
              <kbd className="rounded border border-border bg-card px-1 font-mono">space</kbd> play
            </li>
          </ul>

          <PlaybackConsole
            stepCount={lesson.steps.length}
            stepIndex={stepIndex}
            stepTitles={lesson.steps.map((item) => item.title)}
            playing={playing}
            stepSeconds={seconds}
            timerKey={`${stepIndex}:${replay}:${playCount}:${speed}`}
            speed={speed}
            onToggle={toggle}
            onJump={jump}
            onRestart={() => setReplay((count) => count + 1)}
            onSpeed={() => setSpeedIndex((value) => (value + 1) % SPEEDS.length)}
          />

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm" aria-live="polite">
            <AnimatePresence initial={false}>
              <motion.div
                key={stepIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.25 }}
              >
                <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Step {stepIndex + 1} of {lesson.steps.length}
                </p>
                <h2 className="display mt-1 text-2xl text-balance sm:text-[1.7rem]">{step.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed">{step.body}</p>
                {step.code && (
                  <figure className="mt-3">
                    <figcaption className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {step.code.label}
                    </figcaption>
                    <pre className="overflow-x-auto rounded-lg bg-primary px-3 py-2.5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-primary-foreground [overflow-wrap:anywhere]">
                      {step.code.text}
                    </pre>
                  </figure>
                )}
                {stepIndex === lastStep && !progress?.lab && (
                  <Button className="mt-3" size="lg" onClick={() => openTab("lab")}>
                    <FlaskConical data-icon="inline-start" />
                    Now try it: {lesson.lab.title}
                  </Button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        <div ref={tabsRef} className="min-w-0 scroll-mt-20">
          <Tabs value={tab} onValueChange={(value) => setTab(value as TabId)} className="gap-3">
            <TabsList className="h-11! w-full rounded-xl border border-border bg-card p-1">
              {TABS.map((item) => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="display rounded-lg px-1 text-[15px] tracking-wide text-muted-foreground data-active:bg-primary data-active:text-primary-foreground sm:text-base"
                >
                  {item.label}
                  {item.part && progress?.[item.part] && (
                    <Check className="size-3.5! text-safe in-data-active:text-primary-foreground" strokeWidth={3} aria-label="done" />
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="rounded-xl border border-border bg-card/80 p-4 sm:p-5">
              <TabsContent value="overview">
                <OverviewPanel lesson={lesson} />
              </TabsContent>
              <TabsContent value="parts">
                <PartsPanel
                  lesson={lesson}
                  selected={selected}
                  onSelect={setSelected}
                  onHover={setHovered}
                />
              </TabsContent>
              <TabsContent value="steps">
                <StepsPanel lesson={lesson} stepIndex={stepIndex} onJump={jump} />
              </TabsContent>
              <TabsContent value="lab" keepMounted>
                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="display text-2xl">{lesson.lab.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {lesson.lab.goal}
                    </p>
                  </div>
                  <Lab onComplete={completeLab} />
                  {progress?.lab && (
                    <Note tone="safe" title="Lab complete">
                      {progress.quiz ? (
                        "Nicely done."
                      ) : (
                        <button
                          type="button"
                          className="cursor-pointer font-semibold underline underline-offset-3"
                          onClick={() => openTab("quiz")}
                        >
                          Finish with the quiz
                        </button>
                      )}
                    </Note>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="quiz" keepMounted>
                <Quiz questions={lesson.quiz} onPass={completeQuiz} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      <nav
        aria-label="Lesson navigation"
        className={cn(
          "flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between",
          isComplete(progress) ? "border-safe/50 bg-safe-soft" : "border-border bg-card/80",
        )}
      >
        <div className="text-sm">
          {isComplete(progress) ? (
            <p className="font-semibold text-safe">
              Lesson complete: watched, practised and tested.
            </p>
          ) : (
            <p className="text-muted-foreground">
              Finish the walkthrough, the lab and the quiz to complete this lesson.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {previous && (
            <Link
              href={`/learn/${previous.lesson.slug}`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <ArrowLeft data-icon="inline-start" />
              {previous.number} {previous.lesson.title}
            </Link>
          )}
          {next ? (
            <Link
              href={`/learn/${next.lesson.slug}`}
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              Next: {next.lesson.title}
              <ArrowRight data-icon="inline-end" />
            </Link>
          ) : (
            <Link href="/" className={buttonVariants({ variant: "default", size: "lg" })}>
              Back to the roadmap
              <ArrowRight data-icon="inline-end" />
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
