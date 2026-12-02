import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "Byte to Breach — learn cyber security, one animated lesson at a time",
    template: "%s · Byte to Breach",
  },
  description:
    "An interactive beginner course in cyber security. Watch each attack and defence play out step by step, try it yourself in a safe lab, then check what you learned.",
};

export const viewport: Viewport = {
  themeColor: "#f5f1e6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border/80 px-4 py-6 text-center text-xs text-muted-foreground">
          Every lab here is a simulation that runs only in your browser. Practise
          on real systems only when you own them or have written permission.
        </footer>
      </body>
    </html>
  );
}
