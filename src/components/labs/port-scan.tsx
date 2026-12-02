"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type LabProps, Missions, Note, useCompleteWhen } from "./shared";

type PortState = "open" | "closed" | "filtered";

const PORTS: { port: number; service: string; state: PortState }[] = [
  { port: 22, service: "ssh", state: "open" },
  { port: 23, service: "telnet", state: "closed" },
  { port: 80, service: "http", state: "open" },
  { port: 445, service: "smb", state: "filtered" },
  { port: 3306, service: "mysql", state: "open" },
  { port: 8080, service: "http-alt", state: "closed" },
];

const REPLY: Record<PortState, { text: string; className: string }> = {
  open: { text: "← SYN-ACK", className: "text-safe" },
  closed: { text: "← RST", className: "text-warn" },
  filtered: { text: "no reply (timed out after 2 s)", className: "text-muted-foreground" },
};

const CHOICES: PortState[] = ["open", "closed", "filtered"];

type Probe = "idle" | "sending" | "answered";

export function PortScan({ onComplete }: LabProps) {
  const [probes, setProbes] = useState<Probe[]>(() => PORTS.map(() => "idle"));
  const [picked, setPicked] = useState<(PortState | null)[]>(() => PORTS.map(() => null));
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const probe = (i: number) => {
    setProbes((previous) => previous.map((value, n) => (n === i ? "sending" : value)));
    const wait = PORTS[i].state === "filtered" ? 1600 : 450;
    const id = window.setTimeout(() => {
      setProbes((previous) => previous.map((value, n) => (n === i ? "answered" : value)));
    }, wait);
    timers.current.push(id);
  };

  const allProbed = probes.every((value) => value === "answered");
  const correct = picked.filter((choice, i) => choice === PORTS[i].state).length;
  const allCorrect = correct === PORTS.length;
  useCompleteWhen(allCorrect, onComplete);

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Send a SYN to all six ports on 10.0.0.5", done: allProbed },
          { label: "Label each port open, closed or filtered from its reply", done: allCorrect },
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-primary/20 bg-primary text-primary-foreground">
        <div className="border-b border-white/10 px-3 py-1.5 font-mono text-xs text-primary-foreground/70">
          practice target 10.0.0.5
        </div>
        <ul className="divide-y divide-white/10">
          {PORTS.map((item, i) => {
            const state = probes[i];
            const choice = picked[i];
            const right = choice === item.state;
            return (
              <li key={item.port} className="flex flex-col gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-20 shrink-0 font-mono text-sm">
                    {item.port}
                    <span className="text-primary-foreground/60">/tcp</span>
                  </span>
                  <span className="min-w-0 flex-1 truncate font-mono text-xs" aria-live="polite">
                    {state === "idle" && <span className="text-primary-foreground/50">not probed</span>}
                    {state === "sending" && <span className="animate-pulse">SYN → …</span>}
                    {state === "answered" && (
                      <span
                        className={cn(
                          "rounded bg-background px-1.5 py-0.5 font-semibold",
                          REPLY[item.state].className,
                        )}
                      >
                        {REPLY[item.state].text}
                      </span>
                    )}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={state !== "idle"}
                    onClick={() => probe(i)}
                    aria-label={`Send SYN to port ${item.port}`}
                  >
                    Send SYN
                  </Button>
                </div>
                {state === "answered" && (
                  <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={`Port ${item.port} is…`}>
                    {CHOICES.map((option) => {
                      const selected = choice === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setPicked((previous) => previous.map((v, n) => (n === i ? option : v)))
                          }
                          className={cn(
                            "cursor-pointer rounded-md border px-1 py-1 text-xs font-semibold capitalize transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white/50",
                            !selected && "border-white/25 hover:border-white/60",
                            selected && right && "border-safe bg-safe text-white",
                            selected && !right && "border-danger bg-danger text-white",
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {allCorrect ? (
        <Note tone="safe" title="Scan read correctly">
          Three services answer: SSH on 22, a web server on 80, and MySQL on 3306. A database port
          reachable from the network is the finding you would report first. Port 445 is behind a
          firewall, which is why it stayed silent.
        </Note>
      ) : (
        <Note>
          SYN-ACK means a program accepted the connection. RST means the machine is there but nothing
          is listening. Silence means something dropped your packet on the way.
        </Note>
      )}
    </div>
  );
}
