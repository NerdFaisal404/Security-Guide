const COMMON = new Set([
  "123456", "123456789", "12345678", "12345", "1234567", "password", "password1", "qwerty",
  "qwerty123", "abc123", "111111", "123123", "letmein", "welcome", "admin", "iloveyou", "monkey",
  "dragon", "football", "sunshine", "princess", "000000", "1q2w3e4r", "passw0rd", "p@ssw0rd",
  "changeme", "trustno1", "master", "superman", "baseball",
]);

const BASE_WORDS = [
  "password", "welcome", "summer", "winter", "spring", "autumn", "qwerty", "admin", "letmein",
  "dragon", "monkey", "sunshine", "football", "iloveyou", "princess", "secret", "login", "master",
];

export type Verdict = "common" | "pattern" | "passphrase" | "random";

export interface Estimate {
  verdict: Verdict;
  /** Bits of unpredictability under the stated assumption. */
  bits: number;
  /** Guesses an attacker needs on average. */
  guesses: number;
  pool: number;
  words: number;
}

function poolSize(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  return pool;
}

/** One short unit repeated (aaaa, abcabc) or a straight run (12345678, hgfedcba). */
function isRepetitive(password: string): boolean {
  if (password.length < 3) return false;
  if (/^(.{1,4})\1+$/.test(password)) return true;
  const steps = Array.from(password.slice(1), (ch, i) => ch.charCodeAt(0) - password.charCodeAt(i));
  return steps.every((step) => step === 1) || steps.every((step) => step === -1);
}

/**
 * A rough, honest estimate. Real crackers are smarter than this model, so
 * treat every number as an upper bound.
 */
export function estimate(password: string): Estimate {
  const pool = poolSize(password);
  const lower = password.toLowerCase();

  if (COMMON.has(lower)) {
    return { verdict: "common", bits: 0, guesses: 1, pool, words: 0 };
  }

  const stem = /^([a-z@0$]+?)(\d{0,4})([!@#$%*.?]{0,2})$/i.exec(password);
  if (stem) {
    const normalised = stem[1].toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/\$/g, "s");
    if (BASE_WORDS.includes(normalised)) {
      // A few thousand stems, times capitalisations, digits and suffixes.
      const guesses = 5e6;
      return { verdict: "pattern", bits: Math.log2(guesses), guesses, pool, words: 0 };
    }
  }

  if (isRepetitive(password)) {
    const guesses = 1e4;
    return { verdict: "pattern", bits: Math.log2(guesses), guesses, pool, words: 0 };
  }

  const naiveBits = password.length * Math.log2(Math.max(pool, 1));

  const parts = password.trim().split(/[\s-]+/);
  if (parts.length >= 3 && parts.every((part) => /^[A-Za-z]{2,}$/.test(part))) {
    // Assumes each word was picked at random from a 7,776-word list.
    const bits = Math.min(naiveBits, parts.length * Math.log2(7776));
    return { verdict: "passphrase", bits, guesses: 2 ** bits / 2, pool, words: parts.length };
  }

  return { verdict: "random", bits: naiveBits, guesses: 2 ** naiveBits / 2, pool, words: 0 };
}

const YEAR = 365.25 * 24 * 3600;

function count(value: number, unit: string): string {
  const rounded = Math.max(1, Math.round(value));
  return `${rounded} ${unit}${rounded === 1 ? "" : "s"}`;
}

export function humanTime(seconds: number): string {
  if (seconds < 1) return "instantly";
  if (seconds < 60) return count(seconds, "second");
  if (seconds < 3600) return count(seconds / 60, "minute");
  if (seconds < 86400) return count(seconds / 3600, "hour");
  if (seconds < YEAR) return count(seconds / 86400, "day");
  const years = seconds / YEAR;
  if (years < 1000) return count(years, "year");
  if (years < 1e6) return `${Math.round(years / 1000)} thousand years`;
  if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
  if (years < 1.4e10) return `${Math.round(years / 1e9)} billion years`;
  return "longer than the universe has existed";
}

export const CENTURY = 100 * YEAR;
