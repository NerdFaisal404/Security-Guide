import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/lesson-player";
import { findLesson, lessonRefs } from "@/content";

export function generateStaticParams() {
  return lessonRefs.map((ref) => ({ slug: ref.lesson.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ref = findLesson(slug);
  if (!ref) return {};
  return { title: ref.lesson.title, description: ref.lesson.summary };
}

function LessonSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-[1400px] animate-pulse flex-col gap-5 px-4 py-5 sm:px-6 lg:py-7"
      role="status"
      aria-label="Loading lesson"
    >
      <div className="h-4 w-40 rounded bg-muted" />
      <div className="h-11 w-80 max-w-full rounded bg-muted" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)] lg:gap-6">
        <div className="aspect-[16/9.4] rounded-xl border border-border bg-card" />
        <div className="h-96 rounded-xl border border-border bg-card" />
      </div>
    </div>
  );
}

async function Lesson({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!findLesson(slug)) notFound();
  return <LessonPlayer key={slug} slug={slug} />;
}

export default function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <Lesson params={params} />
    </Suspense>
  );
}
