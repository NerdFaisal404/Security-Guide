"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Stage } from "@/components/lesson/stage";
import { tcpHandshake } from "@/content/lessons/tcp-handshake";

// Steps 1 to 3 of the handshake lesson: SYN, SYN-ACK, ACK.
const DEMO_STEPS = tcpHandshake.steps.slice(1, 4);
const DEMO_ACTORS = tcpHandshake.actors
  .filter((actor) => !actor.hostile)
  .map((actor) => ({ ...actor, y: 46 }));

export function HeroDemo() {
  const router = useRouter();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((value) => value + 1), 2600);
    return () => window.clearInterval(timer);
  }, []);

  const step = DEMO_STEPS[index % DEMO_STEPS.length];

  return (
    <figure className="flex flex-col gap-2">
      <Stage
        actors={DEMO_ACTORS}
        step={step}
        playKey={String(index)}
        speed={1}
        highlight={null}
        onSelect={() => router.push(`/learn/${tcpHandshake.slug}`)}
      />
      <figcaption className="flex items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
        <span>
          From lesson 2.1: <span className="font-semibold text-foreground">{step.title}</span>
        </span>
        <span className="flex gap-1" aria-hidden="true">
          {DEMO_STEPS.map((_, i) => (
            <span
              key={i}
              className={
                i === index % DEMO_STEPS.length
                  ? "h-1 w-5 rounded-full bg-primary"
                  : "h-1 w-5 rounded-full bg-muted"
              }
            />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
