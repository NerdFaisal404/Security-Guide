"use client";

import { useState, type ReactNode } from "react";
import { Paperclip, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { type LabProps, Note, useCompleteWhen } from "./shared";

type SpotId =
  | "sender"
  | "recipient"
  | "subject"
  | "logo"
  | "greeting"
  | "notice"
  | "threat"
  | "link"
  | "attachment"
  | "signature";

const SPOTS: Record<SpotId, { flag: boolean; title: string; why: string }> = {
  sender: {
    flag: true,
    title: "Sender address",
    why: "The display name says IT Help Desk, but the address is at northwind-support.example. Your company's mail comes from northwind.example.",
  },
  recipient: {
    flag: false,
    title: "Recipient address",
    why: "It really is your address. Phishing arrives in real inboxes, so being addressed correctly proves nothing.",
  },
  subject: {
    flag: true,
    title: "Urgent subject line",
    why: "Capital letters and a two-hour deadline. Urgency is there to stop you thinking, or asking a colleague.",
  },
  logo: {
    flag: false,
    title: "Company logo",
    why: "Logos take seconds to copy. A correct logo proves nothing, and it is not a warning sign either.",
  },
  greeting: {
    flag: true,
    title: "Generic greeting",
    why: "“Dear user”. Your own IT team knows your name. Bulk phishing does not.",
  },
  notice: {
    flag: false,
    title: "Password expiry notice",
    why: "On its own this is plausible. Real IT teams send notices like this, which is exactly why attackers imitate them.",
  },
  threat: {
    flag: true,
    title: "Threat of losing access",
    why: "A consequence plus a countdown. Legitimate systems rarely disable an account permanently with two hours' notice by email.",
  },
  link: {
    flag: true,
    title: "Link that goes somewhere else",
    why: "The button says northwind.example, but it points to https://sso-northwind.example/login. Always check the destination, not the text.",
  },
  attachment: {
    flag: true,
    title: "Unexpected attachment",
    why: "Nobody needs an .html file to change a password. Opened locally, it can show a fake sign-in form that mail filters never scanned.",
  },
  signature: {
    flag: false,
    title: "Signature",
    why: "Anyone can type a signature. It tells you nothing either way.",
  },
};

const FLAG_COUNT = Object.values(SPOTS).filter((spot) => spot.flag).length;

function Spot({
  id,
  seen,
  onInspect,
  children,
}: {
  id: SpotId;
  seen: boolean;
  onInspect: (id: SpotId) => void;
  children: ReactNode;
}) {
  const { flag, title } = SPOTS[id];
  return (
    <button
      type="button"
      onClick={() => onInspect(id)}
      aria-label={`Inspect: ${title}${seen ? (flag ? " (red flag found)" : " (not a red flag)") : ""}`}
      className={cn(
        "inline cursor-pointer rounded-sm text-left outline-offset-2 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-ring",
        !seen && "hover:bg-warn-soft/70",
        seen && flag && "bg-danger-soft shadow-[0_0_0_2px_var(--danger)]",
        seen && !flag && "bg-muted shadow-[0_0_0_1.5px_var(--line-strong)]",
      )}
    >
      {children}
    </button>
  );
}

export function PhishSpotter({ onComplete }: LabProps) {
  const [clicked, setClicked] = useState<SpotId[]>([]);
  const found = clicked.filter((id) => SPOTS[id].flag).length;
  const done = found === FLAG_COUNT;
  const last = clicked[clicked.length - 1];
  useCompleteWhen(done, onComplete);

  const inspect = (id: SpotId) =>
    setClicked((list) => [...list.filter((item) => item !== id), id]);
  const spot = (id: SpotId) => ({
    id,
    seen: clicked.includes(id),
    onInspect: inspect,
  });

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          "sticky top-16 z-10 flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm font-medium",
          done ? "border-safe bg-safe-soft text-safe" : "border-border bg-card",
        )}
        aria-live="polite"
      >
        <span>
          {done
            ? "All red flags found."
            : "Click anything in the email that looks wrong."}
        </span>
        <span className="shrink-0 font-mono tabular-nums">
          {found} / {FLAG_COUNT}
        </span>
      </div>

      <article className="overflow-hidden rounded-lg border border-line-strong bg-card text-sm">
        <header className="flex flex-col gap-1 border-b border-border bg-muted/70 px-3 py-2.5">
          <p className="text-xs text-muted-foreground">
            From:{" "}
            <Spot {...spot("sender")}>
              <span className="font-semibold text-foreground">
                IT Help Desk
              </span>{" "}
              <span className="font-mono">
                &lt;helpdesk@northwind-support.example&gt;
              </span>
            </Spot>
          </p>
          <p className="text-xs text-muted-foreground">
            To: <Spot {...spot("recipient")}>you@northwind.example</Spot>
          </p>
          <p className="font-semibold">
            <Spot {...spot("subject")}>
              URGENT: your password expires in 2 hours
            </Spot>
          </p>
        </header>

        <div className="flex flex-col gap-3 px-3 py-3 leading-relaxed">
          <div>
            <Spot {...spot("logo")}>
              <span className="inline-flex items-center gap-1.5 px-1 py-0.5">
                <ShieldCheck className="size-5 text-info" aria-hidden="true" />
                <span className="display text-base text-info">Northwind</span>
              </span>
            </Spot>
          </div>
          <p>
            <Spot {...spot("greeting")}>Dear user,</Spot>
          </p>
          <p>
            <Spot {...spot("notice")}>
              Our records show that your network password is due to expire
              today.
            </Spot>{" "}
            <Spot {...spot("threat")}>
              If you do not confirm your details within 2 hours, your account
              will be permanently disabled.
            </Spot>
          </p>
          <div>
            <Spot {...spot("link")}>
              <span className="inline-block rounded-md bg-info px-3 py-1.5 font-semibold text-white">
                Sign in to northwind.example
              </span>
            </Spot>
            {clicked.includes("link") && (
              <p className="mt-1.5 font-mono text-xs text-danger [overflow-wrap:anywhere]">
                → https://sso-northwind.example/login
              </p>
            )}
          </div>
          <div>
            <Spot {...spot("attachment")}>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 font-mono text-xs">
                <Paperclip className="size-3.5" aria-hidden="true" />
                Password_Policy.html
              </span>
            </Spot>
          </div>
          <p className="text-muted-foreground">
            <Spot {...spot("signature")}>
              Thank you,
              <br />
              IT Help Desk, Northwind
            </Spot>
          </p>
        </div>
      </article>

      {last ? (
        <Note
          tone={SPOTS[last].flag ? "danger" : "muted"}
          title={SPOTS[last].title}
        >
          <span className="font-semibold">
            {SPOTS[last].flag ? "Red flag. " : "Not a signal. "}
          </span>
          {SPOTS[last].why}
        </Note>
      ) : (
        <Note>
          There are {FLAG_COUNT} red flags. Some parts of the email are
          harmless; clicking those tells you why.
        </Note>
      )}

      {done && (
        <Note tone="safe" title="What to do with an email like this">
          Do not click, do not reply. Report it with your mail app&apos;s report
          button or to the security team, then delete it. If you already
          clicked, report that too, straight away.
        </Note>
      )}
    </div>
  );
}
