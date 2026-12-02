"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ListOrdered } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { chapters, lessonRefs } from "@/content";
import { isComplete, partsDone, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 2.5 27.5 6.8v8.4c0 7-4.7 12.3-11.5 14.3C9.2 27.5 4.5 22.2 4.5 15.2V6.8Z"
        fill="var(--primary)"
      />
      <g fill="var(--primary-foreground)">
        <rect x="10" y="10.5" width="5" height="4" rx="0.8" />
        <rect x="17" y="10.5" width="5" height="4" rx="0.8" />
        <rect x="10" y="16.5" width="5" height="4" rx="0.8" />
      </g>
      <rect x="17" y="16.5" width="5" height="4" rx="0.8" fill="#ef6a4c" />
    </svg>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const progress = useProgress();
  const completed = lessonRefs.filter((ref) => isComplete(progress.lessons[ref.lesson.slug])).length;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo className="size-7" />
          <span className="display text-[1.35rem] tracking-wide">Byte to Breach</span>
        </Link>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div
            className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
            aria-label={`${completed} of ${lessonRefs.length} lessons complete`}
          >
            <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-muted sm:block" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-safe transition-[width] duration-500"
                style={{ width: `${(completed / lessonRefs.length) * 100}%` }}
              />
            </span>
            <span className="tabular-nums">
              {completed}/{lessonRefs.length}
              <span className="hidden sm:inline"> lessons</span>
            </span>
          </div>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="outline" size="lg" />}>
              <ListOrdered data-icon="inline-start" />
              Lessons
            </SheetTrigger>
            <SheetContent side="right" className="w-[88%] gap-0 overflow-y-auto sm:max-w-md">
              <SheetHeader className="border-b border-border">
                <SheetTitle className="display text-2xl">All lessons</SheetTitle>
                <SheetDescription>
                  {completed} of {lessonRefs.length} complete. Your progress is saved in this
                  browser.
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="All lessons" className="flex flex-col gap-5 p-4">
                {chapters.map((chapter, c) => (
                  <div key={chapter.id}>
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      {c + 1}. {chapter.title}
                    </p>
                    <ul className="mt-1.5 flex flex-col gap-1">
                      {chapter.lessons.map((lesson, l) => {
                        const href = `/learn/${lesson.slug}`;
                        const state = progress.lessons[lesson.slug];
                        const done = isComplete(state);
                        const current = pathname === href;
                        return (
                          <li key={lesson.slug}>
                            <Link
                              href={href}
                              onClick={() => setOpen(false)}
                              aria-current={current ? "page" : undefined}
                              className={cn(
                                "flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                                current
                                  ? "border-primary bg-card"
                                  : "border-transparent hover:border-border hover:bg-card",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold",
                                  done ? "bg-safe text-white" : "bg-muted text-muted-foreground",
                                )}
                              >
                                {done ? (
                                  <Check className="size-3.5" strokeWidth={3} aria-label="complete" />
                                ) : (
                                  `${c + 1}.${l + 1}`
                                )}
                              </span>
                              <span className="min-w-0 flex-1 leading-snug">{lesson.title}</span>
                              {!done && partsDone(state) > 0 && (
                                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                  {partsDone(state)}/3
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
