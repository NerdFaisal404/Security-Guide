"use client";

import { useState } from "react";
import { FileBadge } from "lucide-react";
import { cn } from "@/lib/utils";
import { type LabProps, Note, useCompleteWhen } from "./shared";

type Verdict = "trust" | "name" | "dates" | "issuer";

const VERDICTS: { id: Verdict; label: string }[] = [
  { id: "trust", label: "Trust it" },
  { id: "name", label: "Reject: wrong name" },
  { id: "dates", label: "Reject: outside its dates" },
  { id: "issuer", label: "Reject: untrusted issuer" },
];

const CERTS: {
  subject: string;
  issuer: string;
  from: string;
  to: string;
  answer: Verdict;
  why: string;
}[] = [
  {
    subject: "shop.northwind.example",
    issuer: "Meridian Trust CA R3",
    from: "10 Nov 2025",
    to: "8 Feb 2026",
    answer: "dates",
    why: "It expired on 8 February, over a month ago. An expired certificate may belong to a key that is no longer protected.",
  },
  {
    subject: "shop.northwind-example.com",
    issuer: "Meridian Trust CA R3",
    from: "2 Jan 2026",
    to: "2 Apr 2026",
    answer: "name",
    why: "A real certificate from a real authority, for a different domain. Someone who owns northwind-example.com is answering in place of the site you asked for.",
  },
  {
    subject: "shop.northwind.example",
    issuer: "shop.northwind.example",
    from: "1 Mar 2026",
    to: "1 Mar 2036",
    answer: "issuer",
    why: "The issuer is the certificate itself: self-signed. Anyone can make one of these for any name, so it proves nothing.",
  },
  {
    subject: "shop.northwind.example",
    issuer: "Meridian Trust CA R3",
    from: "2 Jan 2026",
    to: "2 Apr 2026",
    answer: "trust",
    why: "Right name, today is inside the dates, and it is signed by an authority in your trusted list. This is the one.",
  },
];

export function CertInspector({ onComplete }: LabProps) {
  const [picked, setPicked] = useState<(Verdict | null)[]>(() => CERTS.map(() => null));
  const correct = picked.filter((choice, i) => choice === CERTS[i].answer).length;
  const done = correct === CERTS.length;
  useCompleteWhen(done, onComplete);

  return (
    <div className="flex flex-col gap-3">
      <Note>
        <p>
          You asked for <span className="font-mono font-semibold">shop.northwind.example</span>.
          Today is <span className="font-semibold">12 March 2026</span>. Your browser trusts one
          authority: <span className="font-semibold">Meridian Trust CA R3</span>.
        </p>
        <p className="mt-1">Four different servers answer. Judge each certificate.</p>
      </Note>

      {CERTS.map((cert, i) => {
        const choice = picked[i];
        const right = choice === cert.answer;
        return (
          <div key={i} className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <FileBadge className="size-4" aria-hidden="true" />
              Certificate {i + 1}
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[12.5px]">
              <dt className="text-muted-foreground">issued to</dt>
              <dd className="[overflow-wrap:anywhere]">{cert.subject}</dd>
              <dt className="text-muted-foreground">issued by</dt>
              <dd className="[overflow-wrap:anywhere]">{cert.issuer}</dd>
              <dt className="text-muted-foreground">valid</dt>
              <dd>
                {cert.from} to {cert.to}
              </dd>
            </dl>
            <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Your verdict">
              {VERDICTS.map((verdict) => {
                const selected = choice === verdict.id;
                return (
                  <button
                    key={verdict.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setPicked((previous) => previous.map((v, n) => (n === i ? verdict.id : v)))
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-2 py-1.5 text-xs leading-tight font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      !selected && "border-border bg-background hover:border-line-strong",
                      selected && right && "border-safe bg-safe text-white",
                      selected && !right && "border-danger bg-danger text-white",
                    )}
                  >
                    {verdict.label}
                  </button>
                );
              })}
            </div>
            {choice && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
                <span className={cn("font-semibold", right ? "text-safe" : "text-danger")}>
                  {right ? "Correct. " : "Check again. "}
                </span>
                {right ? cert.why : "Compare the name, the dates and the issuer with the facts at the top."}
              </p>
            )}
          </div>
        );
      })}

      <Note tone={done ? "safe" : "muted"}>
        {done
          ? "All four judged. Your browser makes these same three checks on every HTTPS connection, in milliseconds."
          : `${correct} of ${CERTS.length} judged correctly.`}
      </Note>
    </div>
  );
}
