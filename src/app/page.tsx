import { Eye, FlaskConical, ListChecks } from "lucide-react";
import { HeroDemo } from "@/components/home/hero-demo";
import { ContinueButton, Roadmap } from "@/components/home/roadmap";
import { buttonVariants } from "@/components/ui/button";
import { chapters, lessonRefs, totalMinutes } from "@/content";
import { cn } from "@/lib/utils";

const HOW = [
  {
    icon: Eye,
    title: "Watch it happen",
    text: "Every lesson is an animated diagram. Step through it at your own pace and see exactly which message goes where, and what the attacker gets.",
  },
  {
    icon: FlaskConical,
    title: "Try it yourself",
    text: "Each lesson has a small lab that runs in your browser: bypass a practice login, crack a hash, read a port scan. Nothing real is touched.",
  },
  {
    icon: ListChecks,
    title: "Check you got it",
    text: "Three questions at the end, with the reasoning for each answer. Finish all three parts and the lesson is ticked off on your roadmap.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-14 px-4 py-8 sm:px-6 lg:py-12">
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            A first course in cyber security
          </p>
          <h1 className="display mt-3 text-[3.4rem] text-balance sm:text-7xl">
            See how attacks work.
            <br />
            <span className="text-danger">Then stop them.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-foreground/85">
            {lessonRefs.length} short lessons that play each idea out on screen, from the first
            packet of a connection to a stolen session. No setup, no prior knowledge, about{" "}
            {Math.round(totalMinutes / 10) * 10} minutes in all.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ContinueButton />
            <a
              href="#roadmap"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
            >
              See the roadmap
            </a>
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {[
              { value: chapters.length, label: "chapters" },
              { value: lessonRefs.length, label: "animated lessons" },
              { value: lessonRefs.length, label: "hands-on labs" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="order-2 text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="display text-3xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <HeroDemo />
      </section>

      <section aria-labelledby="how-heading">
        <h2 id="how-heading" className="sr-only">
          How each lesson works
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {HOW.map((item, i) => (
            <li key={item.title} className="rounded-xl border border-border bg-card/80 p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="display text-2xl">
                  <span className="mr-1.5 text-muted-foreground">{i + 1}</span>
                  {item.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="roadmap" aria-labelledby="roadmap-heading" className="scroll-mt-20">
        <div className="mb-8">
          <h2 id="roadmap-heading" className="display text-5xl">
            The roadmap
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            The chapters build on each other, so the order matters the first time through. After
            that, jump to whatever you want to revise.
          </p>
        </div>
        <Roadmap />
      </section>
    </div>
  );
}
