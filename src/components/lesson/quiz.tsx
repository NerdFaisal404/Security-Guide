"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import type { QuizQuestion } from "@/content/types";
import { cn } from "@/lib/utils";

interface QuizProps {
  questions: QuizQuestion[];
  onPass: () => void;
}

export function Quiz({ questions, onPass }: QuizProps) {
  const [picked, setPicked] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const correct = picked.filter(
    (choice, i) => choice === questions[i].answer,
  ).length;
  const passed = correct === questions.length;

  useEffect(() => {
    if (passed) onPass();
  }, [passed, onPass]);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Three quick questions. Pick an answer to check it, and change it as
        often as you like. The reasoning appears once you have it right.
      </p>

      {questions.map((question, q) => {
        const choice = picked[q];
        const answered = choice !== null;
        const right = choice === question.answer;
        return (
          <fieldset key={q} className="flex flex-col gap-2">
            <legend className="mb-2 text-[15px] leading-snug font-semibold">
              <span className="mr-2 font-mono text-xs text-muted-foreground">
                {q + 1}
              </span>
              {question.question}
            </legend>
            {question.options.map((option, o) => {
              const selected = choice === o;
              const showRight = answered && right && selected;
              const showWrong = selected && !right;
              return (
                <label
                  key={o}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-lg border bg-card px-3 py-2.5 text-sm leading-snug transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                    !selected &&
                      "border-border hover:border-line-strong hover:bg-accent/50",
                    showRight && "border-safe bg-safe-soft",
                    showWrong && "border-danger bg-danger-soft",
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${q}`}
                    className="sr-only"
                    checked={selected}
                    onChange={() =>
                      setPicked((previous) =>
                        previous.map((value, i) => (i === q ? o : value)),
                      )
                    }
                  />
                  <span
                    className={cn(
                      "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                      !selected && "border-line-strong",
                      showRight && "border-safe bg-safe text-white",
                      showWrong && "border-danger bg-danger text-white",
                    )}
                    aria-hidden="true"
                  >
                    {showRight && <Check className="size-3" strokeWidth={3} />}
                    {showWrong && <X className="size-3" strokeWidth={3} />}
                  </span>
                  <span>{option}</span>
                </label>
              );
            })}
            <div aria-live="polite">
              {answered && (
                <p
                  className={cn(
                    "mt-1 rounded-md px-3 py-2 text-sm leading-relaxed",
                    right
                      ? "bg-safe-soft/70 text-foreground"
                      : "bg-danger-soft/70 text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "font-semibold",
                      right ? "text-safe" : "text-danger",
                    )}
                  >
                    {right ? "Correct. " : "Not quite. "}
                  </span>
                  {right
                    ? question.why
                    : "Have another look at the options and try again."}
                </p>
              )}
            </div>
          </fieldset>
        );
      })}

      <div
        className={cn(
          "rounded-lg border px-3 py-2.5 text-sm font-medium",
          passed
            ? "border-safe bg-safe-soft text-safe"
            : "border-border bg-muted/60 text-muted-foreground",
        )}
        aria-live="polite"
      >
        {passed
          ? "All correct. Quiz complete."
          : `${correct} of ${questions.length} correct so far.`}
      </div>
    </div>
  );
}
