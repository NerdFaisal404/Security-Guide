import type { Chapter, Lesson } from "./types";
import { offensiveSecurity } from "./lessons/offensive-security";
import { defensiveSecurity } from "./lessons/defensive-security";
import { ciaTriad } from "./lessons/cia-triad";
import { networkJourney } from "./lessons/network-journey";
import { tcpHandshake } from "./lessons/tcp-handshake";
import { dns } from "./lessons/dns";
import { encryption } from "./lessons/encryption";
import { hashing } from "./lessons/hashing";
import { tls } from "./lessons/tls";
import { sqlInjection } from "./lessons/sql-injection";
import { xss } from "./lessons/xss";
import { phishing } from "./lessons/phishing";
import { passwordAttacks } from "./lessons/password-attacks";

export const chapters: Chapter[] = [
  {
    id: "foundations",
    title: "Foundations",
    blurb: "What the job is, what security protects, and how data actually moves.",
    lessons: [offensiveSecurity, defensiveSecurity, ciaTriad, networkJourney],
  },
  {
    id: "networks",
    title: "Networks",
    blurb: "The two conversations behind every connection.",
    lessons: [tcpHandshake, dns],
  },
  {
    id: "cryptography",
    title: "Cryptography",
    blurb: "Keys, fingerprints and the padlock in the address bar.",
    lessons: [encryption, hashing, tls],
  },
  {
    id: "web-attacks",
    title: "Web attacks",
    blurb: "When input turns into code.",
    lessons: [sqlInjection, xss],
  },
  {
    id: "people",
    title: "People and passwords",
    blurb: "The attacks that need no exploit at all.",
    lessons: [phishing, passwordAttacks],
  },
];

export interface LessonRef {
  lesson: Lesson;
  chapter: Chapter;
  /** Position such as "3.2". */
  number: string;
  index: number;
}

export const lessonRefs: LessonRef[] = chapters.flatMap((chapter, c) =>
  chapter.lessons.map((lesson, l) => ({
    lesson,
    chapter,
    number: `${c + 1}.${l + 1}`,
    index: 0,
  })),
);
lessonRefs.forEach((ref, i) => {
  ref.index = i;
});

export function findLesson(slug: string): LessonRef | undefined {
  return lessonRefs.find((ref) => ref.lesson.slug === slug);
}

export const totalMinutes = lessonRefs.reduce((sum, ref) => sum + ref.lesson.minutes, 0);
