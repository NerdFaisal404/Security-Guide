"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { CENTURY, estimate, humanTime, type Verdict } from "@/lib/password-estimate";
import { cn } from "@/lib/utils";
import { FieldLabel, type LabProps, Missions, Note, useCompleteWhen } from "./shared";

const ATTACKERS = [
  {
    name: "Login page with rate limiting",
    detail: "100 guesses an hour",
    perSecond: 100 / 3600,
  },
  {
    name: "Stolen database, slow hash (bcrypt)",
    detail: "10 thousand guesses a second",
    perSecond: 1e4,
  },
  {
    name: "Stolen database, fast hash (SHA-256)",
    detail: "10 billion guesses a second",
    perSecond: 1e10,
  },
];

const EXPLAIN: Record<Verdict, string> = {
  common:
    "This is on every attacker's list of most-used passwords. It is tried first, whatever its length or symbols.",
  pattern:
    "A predictable pattern: a common word with a capital, digits or a symbol added, or a repeated or sequential run. Cracking tools try these straight after the plain word list.",
  passphrase:
    "Several words in a row. Estimated as if each word were picked at random from a list of 7,776; a phrase from a song or a quote is much weaker than that.",
  random:
    "Estimated as if every character were chosen at random. If it contains names, dates or keyboard patterns, the real figure is far lower.",
};

export function PasswordStrength({ onComplete }: LabProps) {
  const [password, setPassword] = useState("");
  const [sawWeak, setSawWeak] = useState(false);
  const [sawStrong, setSawStrong] = useState(false);

  const result = password ? estimate(password) : null;
  const offlineFast = result ? result.guesses / ATTACKERS[2].perSecond : 0;
  useCompleteWhen(sawWeak && sawStrong, onComplete);

  const onChange = (value: string) => {
    setPassword(value);
    if (!value) return;
    const next = estimate(value);
    if (next.verdict === "common" || next.verdict === "pattern") setSawWeak(true);
    if (next.guesses / ATTACKERS[2].perSecond >= CENTURY) setSawStrong(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Test a typical weak choice, such as Summer2026!", done: sawWeak },
          {
            label: "Build one that survives the fastest attacker for at least 100 years",
            done: sawStrong,
          },
        ]}
      />

      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="strength-input">Password to test</FieldLabel>
        <Input
          id="strength-input"
          value={password}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={80}
          placeholder="Type a made-up password"
          className="h-10 bg-card font-mono"
        />
        <p className="text-xs text-muted-foreground">
          Nothing you type leaves this page. Even so, make it a habit never to type a real password
          into a strength checker.
        </p>
      </div>

      {result ? (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "Length", value: String(password.length) },
              {
                label: result.verdict === "passphrase" ? "Words" : "Character set",
                value: String(result.verdict === "passphrase" ? result.words : result.pool),
              },
              { label: "Entropy", value: `${Math.round(result.bits)} bits` },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-border bg-card px-2 py-2">
                <dt className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  {item.label}
                </dt>
                <dd className="font-mono text-base font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-1.5">
            <FieldLabel>Average time to crack</FieldLabel>
            <ul className="flex flex-col gap-1.5" aria-live="polite">
              {ATTACKERS.map((attacker) => {
                const seconds = result.guesses / attacker.perSecond;
                const tone =
                  seconds >= CENTURY ? "safe" : seconds >= 86400 * 30 ? "warn" : "danger";
                return (
                  <li
                    key={attacker.name}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm leading-snug font-medium">{attacker.name}</p>
                      <p className="text-xs text-muted-foreground">{attacker.detail}</p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-1 text-right text-xs font-semibold",
                        tone === "safe" && "bg-safe-soft text-safe",
                        tone === "warn" && "bg-warn-soft text-warn",
                        tone === "danger" && "bg-danger-soft text-danger",
                      )}
                    >
                      {humanTime(seconds)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <Note
            tone={
              result.verdict === "common" || result.verdict === "pattern"
                ? "danger"
                : offlineFast >= CENTURY
                  ? "safe"
                  : "warn"
            }
          >
            {EXPLAIN[result.verdict]}
          </Note>
        </>
      ) : (
        <Note>
          Try a few: a short one, one with symbols swapped in, a long run of unrelated words. Watch
          which change moves the numbers most.
        </Note>
      )}

      {sawWeak && sawStrong && (
        <Note tone="safe" title="What moved the numbers">
          Length did. Each extra random character multiplies the work by the size of the character
          set, and each extra random word by 7,776. And notice the middle row: a slow hash on the
          server buys every user a factor of a million.
        </Note>
      )}
    </div>
  );
}
