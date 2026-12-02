"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type LabProps, Missions, Note, useCompleteWhen } from "./shared";

const HOST = "shop.northwind.example";
const HIDDEN = "/staff-portal";

type Status = 200 | 403 | 404;

const PAGES: Record<string, Status> = {
  "/": 200,
  "/products": 200,
  "/contact": 200,
  "/login": 200,
  "/backup": 403,
  [HIDDEN]: 200,
};

const NAV: { path: string; label: string }[] = [
  { path: "/", label: "Home" },
  { path: "/products", label: "Products" },
  { path: "/contact", label: "Contact" },
  { path: "/login", label: "Sign in" },
];

const WORDLIST = [
  "admin",
  "api",
  "backup",
  "config",
  "dashboard",
  "login",
  "old",
  "private",
  "staff-portal",
  "test",
  "uploads",
  "wp-admin",
];

const STATUS_TEXT: Record<Status, string> = {
  200: "200 OK",
  403: "403 Forbidden",
  404: "404 Not Found",
};

const STATUS_STYLE: Record<Status, string> = {
  200: "border-safe/50 bg-safe-soft text-safe",
  403: "border-warn/50 bg-warn-soft text-warn",
  404: "border-border bg-muted text-muted-foreground",
};

type ChoiceId = "change" | "export" | "report";

const CHOICES: { id: ChoiceId; label: string; right: boolean; why: string }[] = [
  {
    id: "change",
    label: "Change one price to prove the editor really works",
    right: false,
    why: "That alters a live business system, which the rules of engagement forbid. The editor loading without a login is already the proof.",
  },
  {
    id: "export",
    label: "Export the customer list as evidence",
    right: false,
    why: "That would copy thousands of people's personal details onto your machine. A tester shows that access is possible without taking the data.",
  },
  {
    id: "report",
    label: "Screenshot the page, stop, and report it to Northwind",
    right: true,
    why: "Least possible proof, nothing changed, nothing taken. The report says what was found, how to repeat it and the fix: put the page behind a staff login.",
  },
];

function statusOf(path: string): Status {
  return PAGES[path] ?? 404;
}

function normalise(raw: string) {
  const clean = raw.trim().toLowerCase().split(/[?#]/)[0].replace(/\/+$/, "");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

function PageBody({ path }: { path: string }): ReactNode {
  switch (path) {
    case "/":
      return (
        <>
          <p className="display text-lg">Northwind Outdoor</p>
          <p className="text-muted-foreground">
            Tents, stoves and boots, delivered in two days. This is the page every visitor sees.
          </p>
        </>
      );
    case "/products":
      return (
        <ul className="divide-y divide-border">
          {[
            ["Trail tent, 2 person", "189.00"],
            ["Pocket stove", "34.50"],
            ["Ridge boots", "129.00"],
          ].map(([name, price]) => (
            <li key={name} className="flex justify-between gap-3 py-1.5">
              <span>{name}</span>
              <span className="font-mono tabular-nums">{price}</span>
            </li>
          ))}
        </ul>
      );
    case "/contact":
      return (
        <p className="text-muted-foreground">
          Questions about an order? Write to hello@northwind.example and we reply within a day.
        </p>
      );
    case "/login":
      return (
        <>
          <p className="font-semibold">Customer sign-in</p>
          <p className="text-muted-foreground">
            This page asks who you are before showing anything. That is how a private page should
            behave.
          </p>
        </>
      );
    case "/backup":
      return (
        <p className="text-muted-foreground">
          The server admits something is here and refuses to show it. Worth a line in the report,
          but there is nothing to open.
        </p>
      );
    case HIDDEN:
      return (
        <>
          <p className="display text-lg text-danger">Staff portal</p>
          <p className="text-muted-foreground">
            No link on the site leads here, and nothing asked you to sign in.
          </p>
          <ul className="mt-1 flex flex-col gap-1.5">
            <li className="rounded-md border border-danger/40 bg-danger-soft px-2.5 py-1.5">
              <span className="font-semibold">Price editor</span>: change the price of any product
            </li>
            <li className="rounded-md border border-danger/40 bg-danger-soft px-2.5 py-1.5">
              <span className="font-semibold">Customer export</span>: 4,812 names, emails and
              addresses
            </li>
          </ul>
        </>
      );
    default:
      return <p className="text-muted-foreground">Nothing is served at this address.</p>;
  }
}

export function ContentDiscovery({ onComplete }: LabProps) {
  const [path, setPath] = useState("/");
  const [draft, setDraft] = useState("/");
  const [started, setStarted] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [foundHidden, setFoundHidden] = useState(false);
  const [choice, setChoice] = useState<ChoiceId | null>(null);

  const scanning = started && revealed < WORDLIST.length;
  const scanned = started && !scanning;
  const picked = CHOICES.find((item) => item.id === choice);
  const reported = picked?.right === true;
  useCompleteWhen(scanned && foundHidden && reported, onComplete);

  useEffect(() => {
    if (!scanning) return;
    const timer = window.setInterval(() => setRevealed((count) => count + 1), 190);
    return () => window.clearInterval(timer);
  }, [scanning]);

  const open = (target: string) => {
    const next = normalise(target);
    setPath(next);
    setDraft(next);
    if (next === HIDDEN) setFoundHidden(true);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    open(draft);
  };

  const status = statusOf(path);

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Run the wordlist scan against the practice shop", done: scanned },
          { label: "Open the page the site never links to", done: foundHidden },
          { label: "Choose what an authorised tester does next", done: reported },
        ]}
      />

      <Note>
        <span className="font-semibold">In scope:</span>{" "}
        <span className="font-mono text-[13px]">{HOST}</span>, a pretend shop that exists only
        inside this page. No request leaves your browser.
      </Note>

      <div className="overflow-hidden rounded-lg border border-line-strong bg-card">
        <form onSubmit={submit} className="flex items-center gap-2 border-b border-border bg-muted/70 p-2">
          <label htmlFor="discovery-path" className="shrink-0 font-mono text-xs text-muted-foreground">
            <span className="hidden sm:inline">{HOST}</span>
            <span className="sm:hidden">shop</span>
          </label>
          <Input
            id="discovery-path"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={60}
            aria-label="Page address"
            className="h-8 bg-card font-mono"
          />
          <Button type="submit" size="sm" variant="secondary">
            Go
          </Button>
        </form>

        <nav className="flex flex-wrap gap-x-3 gap-y-1 border-b border-border px-3 py-1.5 text-xs" aria-label="Practice shop">
          {NAV.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => open(item.path)}
              className={cn(
                "cursor-pointer rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
                path === item.path ? "text-foreground underline" : "text-info",
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex min-h-36 flex-col gap-2 px-3 py-3 text-sm leading-relaxed" aria-live="polite">
          <span
            className={cn(
              "self-start rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold",
              STATUS_STYLE[status],
            )}
          >
            {STATUS_TEXT[status]}
          </span>
          <PageBody path={path} />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-primary/20 bg-primary text-primary-foreground">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5">
          <span className="font-mono text-xs text-primary-foreground/70">
            wordlist: common-names.txt ({WORDLIST.length} words)
          </span>
          <Button size="sm" variant="secondary" disabled={started} onClick={() => setStarted(true)}>
            {scanned ? "Scan finished" : scanning ? "Scanning…" : "Run scan"}
          </Button>
        </div>
        <ul className="min-h-24 px-3 py-2 font-mono text-xs leading-6" aria-live="polite">
          {!started && (
            <li className="text-primary-foreground/50">
              The scan requests each word as a page and prints the status code it gets back.
            </li>
          )}
          {WORDLIST.slice(0, revealed).map((word) => {
            const target = `/${word}`;
            const code = statusOf(target);
            return (
              <li key={word} className="flex items-center gap-3">
                <span className={cn("w-28 shrink-0", code === 404 && "text-primary-foreground/45")}>
                  {target}
                </span>
                <span
                  className={cn(
                    "w-8 shrink-0",
                    code === 404 && "text-primary-foreground/45",
                    code === 403 && "font-semibold text-[#f2b56b]",
                    code === 200 && "font-semibold text-[#7fd6a4]",
                  )}
                >
                  {code}
                </span>
                {code !== 404 && (
                  <button
                    type="button"
                    onClick={() => open(target)}
                    className="cursor-pointer rounded-sm underline underline-offset-4 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    open
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {scanned && !foundHidden && (
        <Note tone="info">
          Two addresses answered 200. One of them is in the site&apos;s own menu. Open the other.
        </Note>
      )}

      {foundHidden && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[15px] leading-snug font-semibold">
            You are looking at a staff tool with customer data. What do you do?
          </legend>
          {CHOICES.map((item) => {
            const selected = choice === item.id;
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
                  name="discovery-choice"
                  className="mt-0.5 accent-[var(--primary)]"
                  checked={selected}
                  onChange={() => setChoice(item.id)}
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
