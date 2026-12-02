"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { bitDifference, sha256 } from "@/lib/sha256";
import { cn } from "@/lib/utils";
import { FieldLabel, type LabProps, Missions, Note, useCompleteWhen } from "./shared";

const USERS = [
  { name: "maya", salt: "r8Kq2v" },
  { name: "tom", salt: "Zw03hP" },
];

const WORDS = ["123456", "password", "qwerty", "letmein", "dragon", "monkey", "iloveyou", "football"];
const LEAKED_WORD = "dragon";

function Digest({ value, className }: { value: string; className?: string }) {
  return (
    <code
      className={cn(
        "block rounded-md bg-primary px-2.5 py-2 font-mono text-[11.5px] leading-relaxed break-all text-primary-foreground",
        className,
      )}
    >
      {value}
    </code>
  );
}

export function HashLab({ onComplete }: LabProps) {
  const [text, setText] = useState("sunshine42");
  const [previous, setPrevious] = useState<string | null>(null);
  const [salted, setSalted] = useState(false);
  const [everSalted, setEverSalted] = useState(false);
  const [tried, setTried] = useState<string[]>([]);

  const digest = useMemo(() => sha256(text), [text]);
  const changed = previous === null ? null : bitDifference(sha256(previous), digest);
  const leaked = useMemo(() => sha256(LEAKED_WORD), []);
  const cracked = tried.includes(LEAKED_WORD);
  const lastTried = tried[tried.length - 1];

  useCompleteWhen(previous !== null && everSalted && cracked, onComplete);

  return (
    <div className="flex flex-col gap-5">
      <Missions
        items={[
          { label: "Change one character and watch the fingerprint", done: previous !== null },
          { label: "Give two users with the same password different hashes", done: everSalted },
          { label: "Crack the leaked hash with the word list", done: cracked },
        ]}
      />

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">1. Fingerprint anything</h3>
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="hash-input">Input (use a made-up password)</FieldLabel>
          <Input
            id="hash-input"
            value={text}
            maxLength={64}
            autoComplete="off"
            spellCheck={false}
            className="h-9 bg-card font-mono"
            onChange={(event) => {
              setPrevious(text);
              setText(event.target.value);
            }}
          />
        </div>
        <FieldLabel>SHA-256</FieldLabel>
        <Digest value={digest} />
        <p className="text-sm leading-relaxed text-muted-foreground" aria-live="polite">
          {changed === null
            ? "Always 64 hex characters, whatever the input. Now edit a single character."
            : `That edit flipped ${changed} of the 256 bits (${Math.round((changed / 256) * 100)}%). About half change every time, so similar inputs give unrelated fingerprints.`}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">2. Two users, one password</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Maya and Tom both chose the password above. Here is what the database stores.
        </p>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
          <Switch
            checked={salted}
            onCheckedChange={(checked) => {
              setSalted(checked);
              if (checked) setEverSalted(true);
            }}
          />
          Add a random salt for each user
        </label>
        <div className="flex flex-col gap-2">
          {USERS.map((user) => (
            <div key={user.name}>
              <p className="mb-1 font-mono text-xs text-muted-foreground">
                {user.name}
                {salted && (
                  <>
                    {" "}
                    · salt <span className="font-semibold text-safe">{user.salt}</span>
                  </>
                )}
              </p>
              <Digest value={sha256(salted ? user.salt + text : text)} />
            </div>
          ))}
        </div>
        <Note tone={salted ? "safe" : "danger"}>
          {salted
            ? "Different fingerprints for the same password. Cracking Maya's hash now tells the attacker nothing about Tom's."
            : "Identical rows. Anyone holding this table can see at a glance who shares a password, and cracks them all at once."}
        </Note>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">3. Crack a leaked hash</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          This unsalted hash came from a breach. You cannot reverse it, but you can hash likely
          passwords and compare.
        </p>
        <Digest value={leaked} className="bg-danger" />
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Word list">
          {WORDS.map((word) => {
            const wasTried = tried.includes(word);
            const hit = wasTried && word === LEAKED_WORD;
            return (
              <button
                key={word}
                type="button"
                onClick={() => setTried((list) => (list.includes(word) ? [...list.filter((w) => w !== word), word] : [...list, word]))}
                className={cn(
                  "cursor-pointer rounded-md border px-2 py-1.5 font-mono text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  !wasTried && "border-border bg-card hover:border-line-strong",
                  wasTried && !hit && "border-border bg-muted text-muted-foreground line-through",
                  hit && "border-safe bg-safe font-semibold text-white",
                )}
              >
                {word}
              </button>
            );
          })}
        </div>
        {lastTried && (
          <div aria-live="polite" className="flex flex-col gap-1.5">
            <p className="font-mono text-xs text-muted-foreground">sha256({lastTried})</p>
            <Digest value={sha256(lastTried)} className={lastTried === LEAKED_WORD ? "bg-safe" : undefined} />
          </div>
        )}
        {cracked ? (
          <Note tone="safe" title="Match: the password was “dragon”">
            It took {tried.length} {tried.length === 1 ? "guess" : "guesses"}. Real cracking tools do
            the same thing with lists of billions of leaked passwords, at billions of hashes a
            second.
          </Note>
        ) : (
          lastTried && <Note>No match for “{lastTried}”. Try another word.</Note>
        )}
      </section>
    </div>
  );
}
