"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { type LabProps, Note, useCompleteWhen } from "./shared";

type Property = "C" | "I" | "A";

const PROPERTIES: { id: Property; name: string }[] = [
  { id: "C", name: "Confidentiality" },
  { id: "I", name: "Integrity" },
  { id: "A", name: "Availability" },
];

const INCIDENTS: { text: string; answer: Property; why: string }[] = [
  {
    text: "An intruder copies a clinic's patient records and posts them online.",
    answer: "C",
    why: "The records were read by people who should never have seen them. Nothing was changed or taken offline.",
  },
  {
    text: "Ransomware encrypts a city's payroll servers. Staff cannot be paid this month.",
    answer: "A",
    why: "The data still exists but nobody can use it. That is a loss of availability.",
  },
  {
    text: "Someone on the network changes the bank account number on an invoice before it reaches the finance team.",
    answer: "I",
    why: "The message arrived, and it was not secret, but it was no longer what the sender wrote.",
  },
  {
    text: "A botnet floods an online shop with traffic on its busiest day of the year.",
    answer: "A",
    why: "A denial-of-service attack does not read or alter anything. It keeps real customers out.",
  },
  {
    text: "An employee opens a shared folder and reads everyone's salary.",
    answer: "C",
    why: "Missing access control let someone read data they were not entitled to.",
  },
  {
    text: "Malware quietly alters the chlorine readings shown to operators at a water plant.",
    answer: "I",
    why: "The operators can see data, but it is false. Decisions made on altered data are an integrity failure.",
  },
];

export function CiaSorter({ onComplete }: LabProps) {
  const [picked, setPicked] = useState<(Property | null)[]>(() => INCIDENTS.map(() => null));
  const correct = picked.filter((choice, i) => choice === INCIDENTS[i].answer).length;
  useCompleteWhen(correct === INCIDENTS.length, onComplete);

  return (
    <div className="flex flex-col gap-3">
      {INCIDENTS.map((incident, i) => {
        const choice = picked[i];
        const right = choice === incident.answer;
        return (
          <div key={i} className="rounded-lg border border-border bg-card p-3">
            <p className="text-sm leading-snug font-medium">
              <span className="mr-2 font-mono text-xs text-muted-foreground">#{i + 1}</span>
              {incident.text}
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5" role="group" aria-label="Which property was broken?">
              {PROPERTIES.map((property) => {
                const selected = choice === property.id;
                return (
                  <button
                    key={property.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setPicked((previous) => previous.map((v, n) => (n === i ? property.id : v)))
                    }
                    className={cn(
                      "cursor-pointer rounded-md border px-1 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      !selected && "border-border bg-background hover:border-line-strong",
                      selected && right && "border-safe bg-safe text-white",
                      selected && !right && "border-danger bg-danger text-white",
                    )}
                  >
                    {property.name}
                  </button>
                );
              })}
            </div>
            {choice && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
                <span className={cn("font-semibold", right ? "text-safe" : "text-danger")}>
                  {right ? "Yes. " : "Not this one. "}
                </span>
                {right
                  ? incident.why
                  : "Ask what the attacker actually did to the data: read it, change it, or block it?"}
              </p>
            )}
          </div>
        );
      })}
      <Note tone={correct === INCIDENTS.length ? "safe" : "muted"}>
        {correct === INCIDENTS.length
          ? "All six sorted. You can now name what any incident report is really about."
          : `${correct} of ${INCIDENTS.length} sorted correctly.`}
      </Note>
    </div>
  );
}
