"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { type Row, selectWhere, SqlError } from "@/lib/mini-sql";
import { FieldLabel, type LabProps, Missions, Note, useCompleteWhen } from "./shared";

// The practice "database": three rows in memory, invented for this lab.
const USERS: Row[] = [
  { username: "admin", password: "not-a-real-password-7731" },
  { username: "maya", password: "sunshine42" },
  { username: "tom", password: "correct-horse" },
];

type Outcome =
  | { kind: "error"; message: string }
  | { kind: "denied" }
  | { kind: "granted"; user: string; rows: number };

function Typed({ children }: { children: string }) {
  return <span className="rounded-sm bg-[#f3c969] px-0.5 text-[#1a2433]">{children}</span>;
}

export function SqliLab({ onComplete }: LabProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [safe, setSafe] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [hint, setHint] = useState(false);
  const [done, setDone] = useState({ normal: false, bypass: false, fixed: false });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    let result: Outcome;
    if (safe) {
      const match = USERS.find((row) => row.username === username && row.password === password);
      result = match ? { kind: "granted", user: match.username, rows: 1 } : { kind: "denied" };
    } else {
      try {
        // Deliberately vulnerable: the lab exists to show this mistake. The
        // string is run by the in-browser toy evaluator, never a real database.
        const rows = selectWhere(USERS, `username = '${username}' AND password = '${password}'`);
        result = rows.length
          ? { kind: "granted", user: rows[0].username, rows: rows.length }
          : { kind: "denied" };
      } catch (error) {
        result = {
          kind: "error",
          message: error instanceof SqlError ? error.message : "query failed",
        };
      }
    }
    setOutcome(result);

    const injected = username.includes("'") || password.includes("'");
    setDone((previous) => ({
      normal: previous.normal || (result.kind === "granted" && !injected),
      bypass: previous.bypass || (!safe && result.kind === "granted" && result.user === "admin" && injected),
      fixed: previous.fixed || (safe && injected && result.kind === "denied"),
    }));
  };

  useCompleteWhen(done.normal && done.bypass && done.fixed, onComplete);

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          { label: "Sign in normally as maya with the password sunshine42", done: done.normal },
          { label: "Sign in as admin without knowing the admin password", done: done.bypass },
          { label: "Switch on parameterized queries and send the same attack", done: done.fixed },
        ]}
      />

      <form onSubmit={submit} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Northwind staff portal (practice)
        </p>
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="sqli-user">Username</FieldLabel>
          <Input
            id="sqli-user"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={80}
            className="h-9 font-mono"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <FieldLabel htmlFor="sqli-pass">Password (shown, so you can see what you send)</FieldLabel>
          <Input
            id="sqli-pass"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={80}
            className="h-9 font-mono"
          />
        </div>
        <Button type="submit" size="lg" className="self-start px-4">
          Sign in
        </Button>
      </form>

      <div className="flex flex-col gap-1.5">
        <FieldLabel>What the application sends to the database</FieldLabel>
        <pre className="overflow-x-auto rounded-lg bg-primary px-3 py-2.5 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-primary-foreground [overflow-wrap:anywhere]">
          {safe ? (
            <>
              {"SELECT * FROM users\nWHERE username = ? AND password = ?\n\nvalues: [ "}
              <Typed>{JSON.stringify(username)}</Typed>
              {", "}
              <Typed>{JSON.stringify(password)}</Typed>
              {" ]"}
            </>
          ) : (
            <>
              {"SELECT * FROM users\nWHERE username = '"}
              {username && <Typed>{username}</Typed>}
              {"'\n  AND password = '"}
              {password && <Typed>{password}</Typed>}
              {"'"}
            </>
          )}
        </pre>
        <p className="text-xs text-muted-foreground">
          Highlighted text is what you typed.{" "}
          {safe
            ? "It travels separately from the query, so it can only ever be compared as data."
            : "It is pasted straight into the SQL."}
        </p>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
        <Switch
          checked={safe}
          onCheckedChange={(checked) => {
            setSafe(checked);
            setOutcome(null);
          }}
        />
        Use parameterized queries (the fix)
      </label>

      {outcome?.kind === "granted" && (
        <Note tone={outcome.user === "admin" ? "danger" : "safe"} title={`Signed in as ${outcome.user}`}>
          {outcome.rows > 1
            ? `The query matched all ${outcome.rows} users. The application took the first row, which is the administrator.`
            : outcome.user === "admin"
              ? "The database returned the admin row, and the application did not ask how."
              : "One row matched both conditions. This is the login working as designed."}
        </Note>
      )}
      {outcome?.kind === "denied" && (
        <Note tone={safe ? "safe" : "muted"} title="Login failed">
          {safe
            ? "No user has that exact username and password. Quote marks included, your input was treated as plain text."
            : "No row matched. The query was valid SQL, it just was not true for anyone."}
        </Note>
      )}
      {outcome?.kind === "error" && (
        <Note tone="warn" title={`Database error: ${outcome.message}`}>
          An error like this after typing a quote mark is how testers discover injection: it proves
          the input is being read as SQL. Now give the database something it can parse.
        </Note>
      )}

      <div>
        <Button variant="ghost" size="sm" onClick={() => setHint((value) => !value)} aria-expanded={hint}>
          {hint ? "Hide hint" : "Stuck? Show a hint"}
        </Button>
        {hint && (
          <Note className="mt-1.5">
            Type <code className="font-mono font-semibold">admin&apos;--</code> as the username: the
            quote closes the string and the dashes comment out the password check. Or use username{" "}
            <code className="font-mono font-semibold">admin</code> and password{" "}
            <code className="font-mono font-semibold">&apos; OR &apos;1&apos;=&apos;1</code> to make
            the condition true for every row.
          </Note>
        )}
      </div>
    </div>
  );
}
