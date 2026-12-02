"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { FieldLabel, type LabProps, Missions, Mono, Note, useCompleteWhen } from "./shared";

function shiftText(text: string, shift: number): string {
  return text.toUpperCase().replace(/[A-Z]/g, (letter) =>
    String.fromCharCode(((letter.charCodeAt(0) - 65 + shift + 26) % 26) + 65),
  );
}

const SECRET_KEY = 11;
const INTERCEPTED = shiftText("THE VAULT CODE IS SEVEN TWO NINE", SECRET_KEY);

function first(value: number | readonly number[]): number {
  return typeof value === "number" ? value : value[0];
}

export function CipherPlayground({ onComplete }: LabProps) {
  const [message, setMessage] = useState("MEET ME AT NOON");
  const [key, setKey] = useState(3);
  const [encrypted, setEncrypted] = useState(false);

  const [guess, setGuess] = useState(1);
  const [tried, setTried] = useState<Set<number>>(() => new Set([1]));
  const [verdict, setVerdict] = useState<"none" | "wrong" | "right">("none");
  const cracked = verdict === "right";
  useCompleteWhen(encrypted && cracked, onComplete);

  return (
    <div className="flex flex-col gap-5">
      <Missions
        items={[
          { label: "Encrypt a message of your own with a key you choose", done: encrypted },
          { label: "Find the key of the intercepted message", done: cracked },
        ]}
      />

      <section className="flex flex-col gap-2.5">
        <h3 className="text-sm font-semibold">1. Encrypt</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A shift cipher moves every letter the same number of places along the alphabet. The
          number is the key.
        </p>
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="cipher-message">Message</FieldLabel>
          <Input
            id="cipher-message"
            value={message}
            maxLength={60}
            autoComplete="off"
            className="h-9 bg-card font-mono uppercase"
            onChange={(event) => {
              setMessage(event.target.value);
              setEncrypted(true);
            }}
          />
        </div>
        <div className="flex flex-col gap-2">
          <FieldLabel>
            Key: shift by <span className="font-mono text-foreground">{key}</span>
          </FieldLabel>
          <Slider
            aria-label="Encryption key"
            min={1}
            max={25}
            value={[key]}
            onValueChange={(value) => {
              setKey(first(value));
              setEncrypted(true);
            }}
          />
        </div>
        <Mono>{shiftText(message, key) || " "}</Mono>
      </section>

      <section className="flex flex-col gap-2.5">
        <h3 className="text-sm font-semibold">2. Crack</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You intercepted this. You know it is a shift cipher but not the key. There are only 25
          possible keys, so try them.
        </p>
        <Mono className="bg-danger text-white">{INTERCEPTED}</Mono>
        <div className="flex flex-col gap-2">
          <FieldLabel>
            Trying key <span className="font-mono text-foreground">{guess}</span>
            <span className="ml-2 font-normal normal-case">({tried.size} of 25 tried)</span>
          </FieldLabel>
          <Slider
            aria-label="Key to try"
            min={1}
            max={25}
            value={[guess]}
            disabled={cracked}
            onValueChange={(value) => {
              const next = first(value);
              setGuess(next);
              setTried((previous) => new Set(previous).add(next));
              setVerdict("none");
            }}
          />
        </div>
        <Mono>{shiftText(INTERCEPTED, -guess)}</Mono>
        {!cracked && (
          <Button
            variant="outline"
            className="self-start"
            onClick={() => setVerdict(guess === SECRET_KEY ? "right" : "wrong")}
          >
            That reads as English
          </Button>
        )}
        {verdict === "wrong" && (
          <Note tone="warn">Still gibberish with key {guess}. Keep sliding.</Note>
        )}
        {cracked && (
          <Note tone="safe" title={`Cracked with key ${SECRET_KEY}`}>
            You needed {tried.size} {tried.size === 1 ? "try" : "tries"} out of a possible 25. A
            modern 128-bit key has about 340,000,000,000,000,000,000,000,000,000,000,000,000
            possibilities. The method is the same; the key space is what makes it impossible.
          </Note>
        )}
      </section>
    </div>
  );
}
