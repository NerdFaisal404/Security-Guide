"use client";

import { useSyncExternalStore } from "react";

export type Part = "watched" | "lab" | "quiz";
export const PARTS: Part[] = ["watched", "lab", "quiz"];

export type LessonProgress = Partial<Record<Part, boolean>>;

export interface ProgressState {
  lessons: Record<string, LessonProgress>;
  /** Slug of the lesson opened most recently. */
  last?: string;
}

const KEY = "byte-to-breach:progress:v1";
const EMPTY: ProgressState = { lessons: {} };

let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  cache = EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressState;
      if (parsed && typeof parsed.lessons === "object" && parsed.lessons) {
        cache = { lessons: parsed.lessons, last: parsed.last };
      }
    }
  } catch {
    // Private mode or corrupt data: progress just starts empty.
  }
  return cache;
}

function write(next: ProgressState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep the in-memory copy for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function markPart(slug: string, part: Part) {
  const state = read();
  if (state.lessons[slug]?.[part]) return;
  write({
    ...state,
    lessons: { ...state.lessons, [slug]: { ...state.lessons[slug], [part]: true } },
  });
}

export function markOpened(slug: string) {
  const state = read();
  if (state.last === slug) return;
  write({ ...state, last: slug });
}

export function resetProgress() {
  write({ lessons: {} });
}

export function partsDone(progress: LessonProgress | undefined): number {
  return PARTS.filter((part) => progress?.[part]).length;
}

export function isComplete(progress: LessonProgress | undefined): boolean {
  return partsDone(progress) === PARTS.length;
}
