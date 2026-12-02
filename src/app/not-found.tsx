import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-24 sm:px-6">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="display text-5xl">No lesson at this address</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        The link may be old or mistyped. Every lesson is listed on the roadmap.
      </p>
      <Link href="/#roadmap" className={buttonVariants({ size: "lg" })}>
        Open the roadmap
      </Link>
    </div>
  );
}
