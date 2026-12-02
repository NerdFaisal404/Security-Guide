import type { Message } from "@/content/types";

export interface Point {
  x: number;
  y: number;
}

/** A box described by its centre. */
export interface Box extends Point {
  w: number;
  h: number;
}

export interface Wire {
  message: Message;
  start: Point;
  end: Point;
  label: Box;
  angle: number;
}

export interface StageLayout {
  wires: Wire[];
  badges: Map<string, Box>;
}

interface LayoutInput {
  width: number;
  height: number;
  cardW: number;
  cardH: number;
  compact: boolean;
  positions: Map<string, Point>;
  messages: Message[];
  badges: Record<string, string>;
}

const EDGE = 5;
const BOX_PADDING = 14;
const LOCK_WIDTH = 16;
const MONO_ADVANCE = 0.6;

export const LABEL_STYLE = {
  regular: { font: 11.5, maxWidth: 210 },
  compact: { font: 10, maxWidth: 132 },
};

export const BADGE_STYLE = {
  regular: { font: 11, maxWidth: 190 },
  compact: { font: 9.5, maxWidth: 124 },
};

/** Estimated size of a wrapped monospace pill, so it can be placed before it is painted. */
function measure(text: string, font: number, maxWidth: number, extra = 0) {
  const charW = font * MONO_ADVANCE;
  const perLine = Math.max(4, Math.floor((maxWidth - BOX_PADDING - extra) / charW));
  let lines = 1;
  let used = 0;
  let widest = 0;
  for (const word of text.split(/\s+/)) {
    let length = word.length;
    if (used > 0 && used + 1 + length > perLine) {
      widest = Math.max(widest, used);
      lines += 1;
      used = 0;
    }
    while (length > perLine) {
      widest = perLine;
      lines += 1;
      length -= perLine;
    }
    used = used > 0 ? used + 1 + length : length;
  }
  widest = Math.max(widest, used);
  return {
    w: Math.min(maxWidth, Math.ceil(widest * charW) + BOX_PADDING + extra + 2),
    h: Math.ceil(lines * font * 1.25) + 7,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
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

function overlaps(a: Box, b: Box, pad = 0) {
  return (
    Math.abs(a.x - b.x) < (a.w + b.w) / 2 + pad && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + pad
  );
}

function segmentCrosses(a: Point, b: Point, box: Box, pad = 0) {
  const samples = 28;
  for (let i = 0; i <= samples; i++) {
    const p = lerp(a, b, i / samples);
    if (Math.abs(p.x - box.x) < box.w / 2 + pad && Math.abs(p.y - box.y) < box.h / 2 + pad) {
      return true;
    }
  }
  return false;
}

/**
 * Places wires, their labels and the status badges so that nothing sits on
 * top of a card or another pill. Each pill tries a short list of spots and
 * keeps the one with the fewest collisions.
 */
export function layoutStage(input: LayoutInput): StageLayout {
  const { width, height, cardW, cardH, compact, positions, messages } = input;
  const labelStyle = compact ? LABEL_STYLE.compact : LABEL_STYLE.regular;
  const badgeStyle = compact ? BADGE_STYLE.compact : BADGE_STYLE.regular;

  const cards: Box[] = [...positions.values()].map((p) => ({ ...p, w: cardW, h: cardH }));

  const fit = (box: Box): Box => ({
    ...box,
    x: clamp(box.x, box.w / 2 + EDGE, Math.max(box.w / 2 + EDGE, width - box.w / 2 - EDGE)),
    y: clamp(box.y, box.h / 2 + EDGE, Math.max(box.h / 2 + EDGE, height - box.h / 2 - EDGE)),
  });

  const pairKey = (m: Message) => [m.from, m.to].sort().join("|");
  const perPair = new Map<string, number>();
  for (const m of messages) perPair.set(pairKey(m), (perPair.get(pairKey(m)) ?? 0) + 1);
  const seen = new Map<string, number>();

  const lines = messages.flatMap((message) => {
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

    return [{ message, start, end, normal }];
  });

  const badges = new Map<string, Box>();
  for (const [id, text] of Object.entries(input.badges)) {
    const p = positions.get(id);
    if (!p) continue;
    const size = measure(text, badgeStyle.font, badgeStyle.maxWidth);
    const spots: Point[] = [
      { x: p.x, y: p.y + cardH / 2 + 7 + size.h / 2 },
      { x: p.x, y: p.y - cardH / 2 - 7 - size.h / 2 },
      { x: p.x + cardW / 2 + 8 + size.w / 2, y: p.y },
      { x: p.x - cardW / 2 - 8 - size.w / 2, y: p.y },
    ];
    let best: Box | null = null;
    let bestScore = Infinity;
    spots.forEach((spot, order) => {
      const box = fit({ ...spot, ...size });
      let score = order + (Math.abs(box.x - spot.x) + Math.abs(box.y - spot.y)) * 0.5;
      for (const card of cards) if (overlaps(box, card, 2)) score += 1000;
      for (const other of badges.values()) if (overlaps(box, other, 3)) score += 400;
      for (const line of lines) {
        if (segmentCrosses(line.start, line.end, box, 3)) score += 120;
        if (line.message.blocked && overlaps(box, { ...line.end, w: 24, h: 24 }, 2)) score += 300;
      }
      if (score < bestScore) {
        bestScore = score;
        best = box;
      }
    });
    if (best) badges.set(id, best);
  }

  const placed: Box[] = [];
  const wires: Wire[] = lines.map((line, index) => {
    const { message, start, end, normal } = line;
    const size = measure(
      message.label,
      labelStyle.font,
      labelStyle.maxWidth,
      message.lock ? LOCK_WIDTH : 0,
    );
    // Sideways shifts: just clear of the line, or clear of the cards it joins.
    const near = Math.abs(normal.x) * (size.w / 2) + Math.abs(normal.y) * (size.h / 2) + 8;
    const far =
      Math.abs(normal.x) * (cardW / 2 + size.w / 2 + 8) +
      Math.abs(normal.y) * (cardH / 2 + size.h / 2 + 8);
    // Prefer the side that points up or left.
    const up = normal.y > 0 || (normal.y === 0 && normal.x > 0) ? -1 : 1;
    const shifts = [0, up * near, -up * near, up * far, -up * far];
    const stops = message.blocked ? [0.42, 0.3, 0.55, 0.2] : [0.5, 0.36, 0.64, 0.24, 0.76];

    let best: Box = { ...lerp(start, end, stops[0]), ...size };
    let bestScore = Infinity;
    shifts.forEach((shift, shiftOrder) => {
      for (const t of stops) {
        const on = lerp(start, end, t);
        const wanted = { x: on.x + normal.x * shift, y: on.y + normal.y * shift };
        const box = fit({ ...wanted, ...size });
        let score =
          shiftOrder * 30 +
          Math.abs(t - stops[0]) * 60 +
          (Math.abs(box.x - wanted.x) + Math.abs(box.y - wanted.y)) * 2;
        for (const card of cards) if (overlaps(box, card, 3)) score += 1000;
        for (const badge of badges.values()) if (overlaps(box, badge, 3)) score += 600;
        for (const other of placed) if (overlaps(box, other, 4)) score += 600;
        lines.forEach((other, otherIndex) => {
          if (otherIndex !== index && segmentCrosses(other.start, other.end, box, 2)) score += 150;
          if (other.message.blocked && overlaps(box, { ...other.end, w: 24, h: 24 }, 2)) {
            score += 300;
          }
        });
        if (score < bestScore) {
          bestScore = score;
          best = box;
        }
      }
    });
    placed.push(best);

    return {
      message,
      start,
      end,
      label: best,
      angle: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
    };
  });

  return { wires, badges };
}
