# Byte to Breach

An interactive first course in cyber security. Each lesson plays an idea out as an animated diagram, then hands you a small simulated lab and a three-question quiz.

## What is in it

Thirteen lessons in five chapters:

| Chapter | Lessons |
| --- | --- |
| Foundations | Offensive security: think like an attacker, Defensive security: notice it, stop it, fix it, The CIA triad, How data crosses a network |
| Networks | The TCP handshake, How DNS finds a website |
| Cryptography | Encryption keys, Hashing and password storage, The TLS handshake |
| Web attacks | SQL injection, Cross-site scripting |
| People and passwords | Anatomy of a phishing attack, Password attacks and MFA |

Every lesson has three parts:

1. **Watch** - a step-by-step animation of who sends what to whom. Play it, pause it, change the speed, or step with the arrow keys. Click any box on the stage to read what it is.
2. **Lab** - a hands-on exercise: scan a practice shop for a hidden page, bypass a practice login with SQL injection, crack a leaked hash, read a port scan, pick the phishing clues out of an email, and so on.
3. **Quiz** - three questions, each with the reasoning behind the answer.

Finishing all three ticks the lesson off on the roadmap. Progress is saved in the browser's local storage; there are no accounts and no server-side data.

Every lab is a simulation that runs entirely in the browser. Nothing in this project sends traffic to, or attacks, a real system.

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:4317.

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build on port 4317
npm run lint       # ESLint
npm run typecheck  # TypeScript
```

## Changing or adding lessons

The course is data. To follow a different roadmap, edit the content files; the pages rebuild from them.

- `src/content/index.ts` - the chapters and the order of lessons.
- `src/content/lessons/*.ts` - one file per lesson: summary, overview text, the actors on the stage, the steps (messages, status badges, code samples), glossary terms, quiz questions and further reading.
- `src/content/types.ts` - the shape of a lesson.
- `src/components/labs/` - one component per lab, registered in `src/components/labs/index.tsx`. A lesson points at its lab by id.

To add a lesson: copy an existing lesson file, change its `slug`, add it to a chapter in `src/content/index.ts`, and either reuse a lab id or add a new lab component and its id to `LabId` in `src/content/types.ts`.

Actors are placed by percentage (`x`, `y`) on a landscape stage. On narrow screens the stage turns portrait and swaps the two axes, and labels are positioned automatically so they do not cover the boxes.

## Built with

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Motion and Lucide icons.
