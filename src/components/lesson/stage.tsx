"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AppWindow,
  Building2,
  Cloud,
  Database,
  FileBadge,
  Globe,
  HatGlasses,
  Laptop,
  Lock,
  Mail,
  Router,
  ScrollText,
  Server,
  ServerCog,
  Smartphone,
  TriangleAlert,
  User,
  type LucideIcon,
} from "lucide-react";
import type { Actor, IconName, Message, Step, Tone } from "@/content/types";
import { useElementSize } from "@/hooks/use-element-size";
import { cn } from "@/lib/utils";

const ICONS: Record<IconName, LucideIcon> = {
  user: User,
  laptop: Laptop,
  browser: AppWindow,
  server: Server,
  database: Database,
  router: Router,
  cloud: Cloud,
  attacker: HatGlasses,
  certificate: FileBadge,
  mail: Mail,
  phone: Smartphone,
  globe: Globe,
  app: ServerCog,
  "fake-site": TriangleAlert,
  list: ScrollText,
  building: Building2,
};

export const TONE_COLOR: Record<Tone, string> = {
  info: "var(--info)",
  safe: "var(--safe)",
  danger: "var(--danger)",
  warn: "var(--warn)",
  muted: "#8a8475",
};

const LABEL_TONE: Record<Tone, string> = {
  info: "border-info/40 bg-info-soft text-info",
  safe: "border-safe/40 bg-safe-soft text-safe",
  danger: "border-danger/40 bg-danger-soft text-danger",
  warn: "border-warn/40 bg-warn-soft text-warn",
  muted: "border-line-strong bg-muted text-muted-foreground",
};

const CARD_TONE: Record<Tone, string> = {
  info: "border-info bg-info-soft",
  safe: "border-safe bg-safe-soft",
  danger: "border-danger bg-danger-soft",
  warn: "border-warn bg-warn-soft",
  muted: "border-line-strong bg-muted",
};

interface Point {
  x: number;
  y: number;
}

interface Wire {
  message: Message;
  start: Point;
  end: Point;
  label: Point;
  angle: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Where the line from one card's centre towards another leaves the card. */
function edgePoint(from: Point, to: Point, halfW: number, halfH: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return from;
  const tx = dx === 0 ? Infinity : halfW / Math.abs(dx);
  const ty = dy === 0 ? Infinity : halfH / Math.abs(dy);
  const t = Math.min(tx, ty, 0.5);
  return { x: from.x + dx * t, y: from.y + dy * t };
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

interface StageProps {
  actors: Actor[];
  step: Step;
  /** Changing this replays the step's animation. */
  playKey: string;
  speed: number;
  highlight: string | null;
  onSelect: (id: string) => void;
}

export function Stage({ actors, step, playKey, speed, highlight, onSelect }: StageProps) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const portrait = width > 0 && width < 520;
  const compact = width > 0 && width < 680;
  const cardW = compact ? 92 : 128;
  const cardH = compact ? 60 : 76;
  const ready = width > 0 && height > 0;

  const positions = useMemo(() => {
    const map = new Map<string, Point>();
    for (const actor of actors) {
      const px = ((portrait ? actor.y : actor.x) / 100) * width;
      const py = ((portrait ? actor.x : actor.y) / 100) * height;
      map.set(actor.id, {
        x: clamp(px, cardW / 2 + 4, width - cardW / 2 - 4),
        y: clamp(py, cardH / 2 + 4, height - cardH / 2 - 4),
      });
    }
    return map;
  }, [actors, portrait, width, height, cardW, cardH]);

  const messages = useMemo(() => step.messages ?? [], [step.messages]);

  const wires = useMemo<Wire[]>(() => {
    const pairKey = (m: Message) => [m.from, m.to].sort().join("|");
    const perPair = new Map<string, number>();
    for (const m of messages) perPair.set(pairKey(m), (perPair.get(pairKey(m)) ?? 0) + 1);
    const seen = new Map<string, number>();

    return messages.flatMap((message) => {
      const a = positions.get(message.from);
      const b = positions.get(message.to);
      if (!a || !b) return [];
      const key = pairKey(message);
      const count = perPair.get(key) ?? 1;
      const nth = seen.get(key) ?? 0;
      seen.set(key, nth + 1);

      const gap = 7;
      let start = edgePoint(a, b, cardW / 2 + gap, cardH / 2 + gap);
      let end = edgePoint(b, a, cardW / 2 + gap, cardH / 2 + gap);

      // Messages between the same two cards run side by side. The normal is
      // taken from the sorted pair so both directions shift consistently.
      const [first, second] = message.from < message.to ? [a, b] : [b, a];
      const length = Math.hypot(second.x - first.x, second.y - first.y) || 1;
      const normal = { x: -(second.y - first.y) / length, y: (second.x - first.x) / length };
      const offset = (nth - (count - 1) / 2) * 26;
      start = { x: start.x + normal.x * offset, y: start.y + normal.y * offset };
      end = { x: end.x + normal.x * offset, y: end.y + normal.y * offset };

      if (message.blocked) end = lerp(start, end, 0.62);
      const along = count === 1 ? 0.5 : 0.3 + (0.4 * nth) / (count - 1);
      return [
        {
          message,
          start,
          end,
          label: lerp(start, end, message.blocked ? 0.42 : along),
          angle: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
        },
      ];
    });
  }, [messages, positions, cardW, cardH]);

  const involved = useMemo(() => {
    const ids = new Set<string>(step.focus ?? []);
    for (const m of messages) {
      ids.add(m.from);
      ids.add(m.to);
    }
    Object.keys(step.badges ?? {}).forEach((id) => ids.add(id));
    Object.keys(step.tones ?? {}).forEach((id) => ids.add(id));
    return ids;
  }, [step, messages]);

  const beat = reduceMotion ? 0 : 0.95 / speed;
  const travel = reduceMotion ? 0 : 0.6 / speed;

  return (
    <div
      ref={ref}
      className="stage-grid relative w-full overflow-hidden rounded-xl border border-line-strong shadow-[0_1px_0_rgb(255_255_255/0.6)_inset,0_10px_30px_-18px_rgb(26_36_51/0.45)]"
      style={{ aspectRatio: portrait ? "4 / 5" : "16 / 9.4" }}
    >
      {ready && (
        <>
          <svg
            key={playKey}
            className="pointer-events-none absolute inset-0"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            aria-hidden="true"
          >
            {wires.map((wire, i) => {
              const color = TONE_COLOR[wire.message.tone ?? "info"];
              const delay = i * beat;
              const d = `M ${wire.start.x} ${wire.start.y} L ${wire.end.x} ${wire.end.y}`;
              return (
                <g key={i}>
                  {wire.message.dashed ? (
                    <motion.path
                      d={d}
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray="5 6"
                      strokeLinecap="round"
                      fill="none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.9 }}
                      transition={{ delay, duration: travel }}
                    />
                  ) : (
                    <motion.path
                      d={d}
                      stroke={color}
                      strokeWidth={2.25}
                      strokeLinecap="round"
                      fill="none"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{
                        pathLength: { delay, duration: travel, ease: "easeInOut" },
                        opacity: { delay, duration: 0.01 },
                      }}
                    />
                  )}
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: delay + travel, duration: reduceMotion ? 0 : 0.15 }}
                  >
                    {wire.message.blocked ? (
                      <g
                        transform={`translate(${wire.end.x} ${wire.end.y})`}
                        stroke={TONE_COLOR.danger}
                        strokeWidth={3}
                        strokeLinecap="round"
                      >
                        <circle r={10} fill="var(--paper)" strokeWidth={2} />
                        <path d="M -4.5 -4.5 L 4.5 4.5 M 4.5 -4.5 L -4.5 4.5" />
                      </g>
                    ) : (
                      <path
                        d="M 0 0 L -10 -5.5 L -10 5.5 Z"
                        fill={color}
                        transform={`translate(${wire.end.x} ${wire.end.y}) rotate(${wire.angle})`}
                      />
                    )}
                  </motion.g>
                  {!reduceMotion && (
                    <motion.circle
                      r={5.5}
                      fill={color}
                      stroke="var(--paper)"
                      strokeWidth={2}
                      initial={{ cx: wire.start.x, cy: wire.start.y, opacity: 0 }}
                      animate={{ cx: wire.end.x, cy: wire.end.y, opacity: [0, 1, 1, 0] }}
                      transition={{
                        delay,
                        duration: travel,
                        ease: "easeInOut",
                        opacity: { delay, duration: travel, times: [0, 0.1, 0.85, 1] },
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div key={`labels-${playKey}`} className="pointer-events-none absolute inset-0">
            {wires.map((wire, i) => (
              <motion.div
                key={i}
                className={cn(
                  "absolute flex w-max items-center gap-1 rounded-md border px-1.5 py-0.5 text-center font-mono leading-tight font-medium shadow-sm",
                  compact ? "max-w-[128px] text-[10px]" : "max-w-[210px] text-[11.5px]",
                  LABEL_TONE[wire.message.tone ?? "info"],
                )}
                style={{ left: wire.label.x, top: wire.label.y, x: "-50%", y: "-50%" }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * beat + travel * 0.45, duration: reduceMotion ? 0 : 0.2 }}
              >
                {wire.message.lock && <Lock className="size-3 shrink-0" aria-hidden="true" />}
                <span className="min-w-0 break-words">{wire.message.label}</span>
              </motion.div>
            ))}
          </div>

          {actors.map((actor) => {
            const point = positions.get(actor.id);
            if (!point) return null;
            const Icon = ICONS[actor.icon];
            const tone = step.tones?.[actor.id];
            const badge = step.badges?.[actor.id];
            const active = involved.size === 0 || involved.has(actor.id);
            const lit = highlight === actor.id;
            const badgeAbove = point.y / height > 0.68;
            return (
              <div
                key={actor.id}
                className="absolute"
                style={{ left: point.x, top: point.y, width: cardW, height: cardH, translate: "-50% -50%" }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(actor.id)}
                  aria-label={`${actor.name}: show in key parts`}
                  className={cn(
                    "flex size-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-[1.5px] px-1.5 text-center transition-[opacity,box-shadow,background-color,border-color] duration-300 outline-none",
                    "shadow-[0_2px_0_rgb(26_36_51/0.12)] hover:shadow-[0_3px_0_rgb(26_36_51/0.2)] focus-visible:ring-3 focus-visible:ring-ring/60",
                    tone
                      ? CARD_TONE[tone]
                      : actor.hostile
                        ? "border-danger/70 bg-[#fbece6]"
                        : "border-primary/70 bg-card",
                    !active && !lit && "opacity-45",
                    lit && "ring-3 ring-primary/50",
                  )}
                >
                  <Icon
                    className={cn(
                      compact ? "size-5" : "size-6",
                      actor.hostile ? "text-danger" : "text-primary",
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span
                    className={cn(
                      "leading-none font-semibold text-foreground",
                      compact ? "text-[11px]" : "text-[12.5px]",
                    )}
                  >
                    {compact ? (actor.short ?? actor.name) : actor.name}
                  </span>
                </button>
                {badge && (
                  <motion.div
                    key={`${playKey}-${badge}`}
                    className={cn(
                      "pointer-events-none absolute left-1/2 z-10 w-max rounded border border-primary/25 bg-primary px-1.5 py-0.5 text-center font-mono leading-tight text-primary-foreground shadow-sm",
                      compact ? "max-w-[124px] text-[9.5px]" : "max-w-[190px] text-[11px]",
                      badgeAbove ? "bottom-full mb-1.5" : "top-full mt-1.5",
                    )}
                    style={{ x: "-50%" }}
                    initial={{ opacity: 0, y: badgeAbove ? 4 : -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduceMotion ? 0 : Math.min(messages.length * beat, 1.2 / speed),
                      duration: reduceMotion ? 0 : 0.25,
                    }}
                  >
                    {badge}
                  </motion.div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
