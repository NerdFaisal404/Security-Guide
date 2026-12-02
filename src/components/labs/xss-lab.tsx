"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { FieldLabel, type LabProps, Missions, Mono, Note, useCompleteWhen } from "./shared";

// Nothing typed here is ever inserted as HTML. The lab inspects the text and
// describes what a browser would do with it.

const SCRIPT_TAG = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/i;
const EVENT_HANDLER = /<[a-z][^>]*\s(on[a-z]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i;
const SCRIPT_URL = /<a\b[^>]*href\s*=\s*["']?\s*javascript:([^"'>\s]*)/i;

function payloadOf(comment: string): string | null {
  const script = SCRIPT_TAG.exec(comment);
  if (script) return script[1].trim() || "(empty script)";
  const handler = EVENT_HANDLER.exec(comment);
  if (handler) return `${handler[1]} handler: ${handler[2].replace(/^["']|["']$/g, "")}`;
  const link = SCRIPT_URL.exec(comment);
  if (link) return `javascript: link: ${link[1]}`;
  return null;
}

function visibleText(comment: string): string {
  return comment
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<[^>]*>/g, "")
    .trim();
}

function encode(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STARTING = [
  { author: "Priya", text: "Lovely little shop. The tea arrived in two days." },
  { author: "Jonas", text: "Good prices, would order again." },
];

export function XssLab({ onComplete }: LabProps) {
  const [comments, setComments] = useState(STARTING);
  const [draft, setDraft] = useState("");
  const [encoded, setEncoded] = useState(false);
  const [ranOnce, setRanOnce] = useState(false);
  const [hint, setHint] = useState(false);

  const stored = comments.some((comment) => payloadOf(comment.text));
  const fixed = encoded && stored;
  useCompleteWhen(ranOnce && fixed, onComplete);

  const post = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setComments((list) => [...list, { author: "You", text }]);
    if (!encoded && payloadOf(text)) setRanOnce(true);
    setDraft("");
  };

  const latest = comments[comments.length - 1];

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Post a comment that runs as script for every visitor", done: ranOnce },
          { label: "Switch on output encoding and see the same comment made harmless", done: fixed },
        ]}
      />

      <div className="overflow-hidden rounded-lg border border-line-strong bg-card">
        <div className="flex items-center gap-2 border-b border-border bg-muted px-3 py-1.5">
          <span className="flex gap-1" aria-hidden="true">
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="size-2 rounded-full bg-line-strong" />
          </span>
          <span className="truncate rounded bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            https://guestbook.practice.example/
          </span>
        </div>
        <div className="p-3">
          <p className="display text-lg">Guestbook</p>
          <ul className="mt-2 flex flex-col gap-2">
            {comments.map((comment, i) => {
              const payload = payloadOf(comment.text);
              const runs = payload !== null && !encoded;
              const shown = runs ? visibleText(comment.text) : comment.text;
              return (
                <li key={i} className="rounded-md border border-border bg-background px-2.5 py-2 text-sm">
                  <p className="text-xs font-semibold text-muted-foreground">{comment.author}</p>
                  <p className="leading-snug [overflow-wrap:anywhere]">
                    {shown || <span className="text-muted-foreground italic">(nothing visible)</span>}
                  </p>
                  {runs && (
                    <div className="mt-2 flex gap-2 rounded-md border border-danger bg-danger-soft px-2 py-1.5 text-xs leading-snug">
                      <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-danger" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="font-semibold text-danger">
                          A visitor&apos;s browser would run this
                        </p>
                        <p className="font-mono [overflow-wrap:anywhere]">{payload}</p>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <form onSubmit={post} className="mt-3 flex flex-col gap-1.5">
            <FieldLabel htmlFor="xss-comment">Leave a comment</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="xss-comment"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={160}
                placeholder="Say something nice"
                className="h-9 min-w-0 flex-1 font-mono"
              />
              <Button type="submit" size="lg" disabled={!draft.trim()} className="px-3.5">
                Post
              </Button>
            </div>
          </form>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
        <Switch checked={encoded} onCheckedChange={setEncoded} />
        Encode comments on output (the fix)
      </label>

      <div className="flex flex-col gap-1.5">
        <FieldLabel>HTML the server sends for the newest comment</FieldLabel>
        <Mono>{`<li>${encoded ? encode(latest.text) : latest.text}</li>`}</Mono>
      </div>

      {stored && !encoded && (
        <Note tone="danger" title="Stored XSS">
          Your comment is saved on the server and sent, unchanged, to everyone who opens the
          guestbook. Each of their browsers runs it with full access to this site: cookies, page
          contents, anything the visitor can do.
        </Note>
      )}
      {fixed && (
        <Note tone="safe" title="Encoded on output">
          Same comment, same database. The server now sends &amp;lt; instead of &lt;, so the browser
          draws the characters and never sees a tag. Encoding at output fixes payloads that were
          already stored, too.
        </Note>
      )}
      {!stored && (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setHint((value) => !value)} aria-expanded={hint}>
            {hint ? "Hide hint" : "Stuck? Show a hint"}
          </Button>
          {hint && (
            <Note className="mt-1.5">
              Try <code className="font-mono font-semibold">&lt;script&gt;alert(1)&lt;/script&gt;</code>.
              Sites that filter the word “script” are often still open to{" "}
              <code className="font-mono font-semibold">&lt;img src=x onerror=alert(1)&gt;</code>.
            </Note>
          )}
        </div>
      )}
    </div>
  );
}
