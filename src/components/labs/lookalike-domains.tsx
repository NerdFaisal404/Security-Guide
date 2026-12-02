"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { type LabProps, Note, useCompleteWhen } from "./shared";

interface Link {
  /** Text before the registrable domain, the domain itself, and the rest. */
  before: string;
  domain: string;
  after: string;
  genuine: boolean;
  why: string;
}

const LINKS: Link[] = [
  {
    before: "https://accounts.",
    domain: "northwind.example",
    after: "/login",
    genuine: true,
    why: "“accounts” is a subdomain. The registered name is still northwind.example, so only its owner could have created it.",
  },
  {
    before: "https://northwind.example.",
    domain: "account-check.net",
    after: "/login",
    genuine: false,
    why: "Read from the right. The registered name is account-check.net; “northwind.example” in front is just a subdomain its owner typed.",
  },
  {
    before: "https://",
    domain: "northvvind.example",
    after: "/reset",
    genuine: false,
    why: "Two letter v's standing in for a w. At a glance, and in some fonts, they are the same shape.",
  },
  {
    before: "https://",
    domain: "northwind.example",
    after: "/help?from=email",
    genuine: true,
    why: "The domain is exactly right. What follows the first single slash is only a path on that site.",
  },
  {
    before: "https://",
    domain: "northwind-example.com",
    after: "/secure",
    genuine: false,
    why: "A hyphen replaced the dot. That makes northwind-example.com a different name that anyone could register.",
  },
  {
    before: "https://",
    domain: "nörthwind.example",
    after: "/",
    genuine: false,
    why: "The ö is a different letter from o, so this is a different domain. Its real form is xn--nrthwind-n4a.example.",
  },
];

export function LookalikeDomains({ onComplete }: LabProps) {
  const [picked, setPicked] = useState<(boolean | null)[]>(() => LINKS.map(() => null));
  const correct = picked.filter((choice, i) => choice === LINKS[i].genuine).length;
  const done = correct === LINKS.length;
  useCompleteWhen(done, onComplete);

  return (
    <div className="flex flex-col gap-3">
      <Note>
        Your company&apos;s real domain is{" "}
        <span className="font-mono font-semibold">northwind.example</span>. To find who owns a
        link, look at the host name (between https:// and the next slash) and read it from the
        right: top-level domain first, then the name that was registered.
      </Note>

      {LINKS.map((link, i) => {
        const choice = picked[i];
        const answered = choice !== null;
        const right = choice === link.genuine;
        return (
          <div key={i} className="rounded-lg border border-border bg-card p-3">
            <p className="font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
              {link.before}
              <span
                className={cn(
                  "rounded-sm transition-colors",
                  answered && right && (link.genuine ? "bg-safe-soft text-safe" : "bg-danger-soft text-danger"),
                  answered && right && "px-0.5 font-semibold",
                )}
              >
                {link.domain}
              </span>
              {link.after}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5" role="group" aria-label="Is this link genuine?">
              {[true, false].map((option) => {
                const selected = choice === option;
                return (
                  <button
                    key={String(option)}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setPicked((previous) => previous.map((v, n) => (n === i ? option : v)))
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      !selected && "border-border bg-background hover:border-line-strong",
                      selected && right && "border-safe bg-safe text-white",
                      selected && !right && "border-danger bg-danger text-white",
                    )}
                  >
                    {option ? "Genuine" : "Lookalike"}
                  </button>
                );
              })}
            </div>
            {answered && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
                <span className={cn("font-semibold", right ? "text-safe" : "text-danger")}>
                  {right ? "Right. " : "Look again. "}
                </span>
                {right ? link.why : "Find the host name and read it from the right-hand end."}
              </p>
            )}
          </div>
        );
      })}

      <Note tone={done ? "safe" : "muted"}>
        {done
          ? "All six judged correctly. The highlighted part of each link is the name that was actually registered."
          : `${correct} of ${LINKS.length} judged correctly.`}
      </Note>
    </div>
  );
}
