"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { type LabProps, Missions, Note, useCompleteWhen } from "./shared";

type Verdict = "attack" | "false-alarm";

const ALERTS: { title: string; detail: string; answer: Verdict; why: string }[] = [
  {
    title: "Failed login",
    detail: "09:02 · user maya · from the office VPN · the next attempt succeeded",
    answer: "false-alarm",
    why: "One mistyped password from a known address, then success. That is a Monday morning, not an attack.",
  },
  {
    title: "Many failed logins, then a success",
    detail: "02:11 to 02:14 · user admin · 412 failures, then a success · address never seen before",
    answer: "attack",
    why: "Hundreds of guesses a second apart, then one works, from an unknown address at 2 am. Somebody guessed the admin password.",
  },
  {
    title: "Large download by a server",
    detail: "03:00 · backup server · 300 MB from the antivirus vendor · same time every night",
    answer: "false-alarm",
    why: "Scheduled, expected and from a known supplier. Alerts like this get tuned so they stop waking people up.",
  },
];

const ATTACKER_IP = "198.51.100.23";
const OFFICE_IP = "192.0.2.44";

const LOG: { time: string; ip: string; request: string; status: number; gap?: string }[] = [
  { time: "02:10:44", ip: "203.0.113.7", request: "GET /products", status: 200 },
  { time: "02:11:07", ip: ATTACKER_IP, request: "POST /login user=admin", status: 401 },
  {
    time: "02:11:08",
    ip: ATTACKER_IP,
    request: "POST /login user=admin",
    status: 401,
    gap: "… 410 more lines like the two above …",
  },
  { time: "02:13:30", ip: OFFICE_IP, request: "POST /login user=maya", status: 200 },
  { time: "02:14:52", ip: ATTACKER_IP, request: "POST /login user=admin", status: 200 },
  { time: "02:15:03", ip: ATTACKER_IP, request: "GET /admin/customers", status: 200 },
  { time: "02:15:20", ip: "203.0.113.7", request: "GET /contact", status: 200 },
];

const WRONG_BLOCK: Record<string, string> = {
  [OFFICE_IP]:
    "That is the office VPN. Blocking it would lock out your own night staff and leave the attacker connected.",
  "203.0.113.7":
    "That visitor only looked at product pages. Blocking a customer does nothing to the attacker.",
};

type NextId = "reset" | "close" | "delete";

const NEXT_STEPS: { id: NextId; label: string; right: boolean; why: string }[] = [
  {
    id: "close",
    label: "Close the incident: the address is blocked",
    right: false,
    why: "The attacker still knows the admin password and can come back from any other address in seconds.",
  },
  {
    id: "reset",
    label: "End the admin session and reset the admin password",
    right: true,
    why: "Now the stolen password is worthless and the open session is gone. With the attacker fully out, the investigation can start.",
  },
  {
    id: "delete",
    label: "Clear the web server log to tidy up",
    right: false,
    why: "The log is the evidence. Without it nobody can tell what the attacker opened or changed.",
  },
];

export function SocTriage({ onComplete }: LabProps) {
  const [verdicts, setVerdicts] = useState<(Verdict | null)[]>(() => ALERTS.map(() => null));
  const [blocked, setBlocked] = useState(false);
  const [wrongBlock, setWrongBlock] = useState<string | null>(null);
  const [next, setNext] = useState<NextId | null>(null);

  const triaged = verdicts.every((verdict, i) => verdict === ALERTS[i].answer);
  const picked = NEXT_STEPS.find((item) => item.id === next);
  const contained = picked?.right === true;
  useCompleteWhen(triaged && blocked && contained, onComplete);

  const block = (ip: string) => {
    if (ip === ATTACKER_IP) {
      setBlocked(true);
      setWrongBlock(null);
    } else {
      setWrongBlock(ip);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Triage three alerts: real attack or false alarm", done: triaged },
          { label: "Block the attacker's address at the firewall", done: blocked },
          { label: "Choose the next containment step", done: contained },
        ]}
      />

      <section className="flex flex-col gap-2.5" aria-label="Alert queue">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Alert queue
        </p>
        {ALERTS.map((alert, i) => {
          const verdict = verdicts[i];
          const right = verdict === alert.answer;
          return (
            <div key={alert.title} className="rounded-lg border border-border bg-card p-3">
              <p className="text-sm leading-snug font-semibold">{alert.title}</p>
              <p className="mt-0.5 font-mono text-xs leading-relaxed text-muted-foreground">
                {alert.detail}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label={`Verdict for: ${alert.title}`}>
                {(
                  [
                    ["attack", "Real attack"],
                    ["false-alarm", "False alarm"],
                  ] as const
                ).map(([id, label]) => {
                  const selected = verdict === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setVerdicts((previous) => previous.map((v, n) => (n === i ? id : v)))
                      }
                      className={cn(
                        "cursor-pointer rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        !selected && "border-border bg-background hover:border-line-strong",
                        selected && right && "border-safe bg-safe text-white",
                        selected && !right && "border-danger bg-danger text-white",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 min-h-10 text-[13px] leading-snug text-muted-foreground" aria-live="polite">
                {verdict && (
                  <>
                    <span className={cn("font-semibold", right ? "text-safe" : "text-danger")}>
                      {right ? "Correct. " : "Look again. "}
                    </span>
                    {right
                      ? alert.why
                      : "Check who it is, where they are connecting from, the time, and how often it happened."}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-2" aria-label="Web server log">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Web server log: select an address to block it
        </p>
        <div className="overflow-hidden rounded-lg border border-primary/20 bg-primary text-primary-foreground">
          <div className="border-b border-white/10 px-3 py-1.5 font-mono text-xs text-primary-foreground/70">
            known addresses: {OFFICE_IP} = office VPN
          </div>
          <ul className="divide-y divide-white/10 font-mono text-xs">
            {LOG.map((line, i) => {
              const isBlocked = blocked && line.ip === ATTACKER_IP;
              return (
                <li key={i}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-1.5">
                    <span className="text-primary-foreground/60">{line.time}</span>
                    <button
                      type="button"
                      onClick={() => block(line.ip)}
                      disabled={isBlocked}
                      aria-label={`Block ${line.ip}`}
                      className={cn(
                        "rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                        isBlocked
                          ? "text-[#f2a39c] line-through decoration-2"
                          : "cursor-pointer hover:text-white",
                      )}
                    >
                      {line.ip}
                    </button>
                    <span className="min-w-0 flex-1 basis-40">{line.request}</span>
                    <span
                      className={cn(
                        "font-semibold",
                        line.status === 200 ? "text-[#7fd6a4]" : "text-[#f2b56b]",
                      )}
                    >
                      {line.status}
                    </span>
                  </div>
                  {line.gap && (
                    <p className="border-t border-white/10 px-3 py-1.5 text-primary-foreground/50">
                      {line.gap}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="min-h-14" aria-live="polite">
          {blocked ? (
            <Note tone="safe">
              <span className="font-semibold">Firewall rule added: </span>
              <span className="font-mono text-[13px]">deny {ATTACKER_IP}</span>. Its requests now
              stop at the door.
            </Note>
          ) : wrongBlock ? (
            <Note tone="danger">
              <span className="font-semibold">Not that one. </span>
              {WRONG_BLOCK[wrongBlock]}
            </Note>
          ) : (
            <Note>401 means the login was refused. 200 means the request succeeded.</Note>
          )}
        </div>
      </section>

      {blocked && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[15px] leading-snug font-semibold">
            The address is blocked, but the attacker was signed in as admin for three minutes. What
            next?
          </legend>
          {NEXT_STEPS.map((item) => {
            const selected = next === item.id;
            return (
              <label
                key={item.id}
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 rounded-lg border bg-card px-3 py-2.5 text-sm leading-snug transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  !selected && "border-border hover:border-line-strong hover:bg-accent/50",
                  selected && item.right && "border-safe bg-safe-soft",
                  selected && !item.right && "border-danger bg-danger-soft",
                )}
              >
                <input
                  type="radio"
                  name="soc-next"
                  className="mt-0.5 accent-[var(--primary)]"
                  checked={selected}
                  onChange={() => setNext(item.id)}
                />
                <span>{item.label}</span>
              </label>
            );
          })}
          <div className="min-h-16" aria-live="polite">
            {picked && (
              <Note tone={picked.right ? "safe" : "danger"}>
                <span className="font-semibold">{picked.right ? "Right. " : "Not this. "}</span>
                {picked.why}
              </Note>
            )}
          </div>
        </fieldset>
      )}
    </div>
  );
}
