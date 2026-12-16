import type { Metadata } from "next";
import { fontHeading, fontBody, fontMono } from "@/lib/fonts";
import { Footer } from "@/components/footer";
import { getSiteUrl } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Purpleprint",
    template: "%s — Purpleprint",
  },
  description:
    "Real course and professor reviews for Western University's Faculty of Engineering, from the students who took them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontHeading.variable} ${fontBody.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <div className="blueprint-grid" aria-hidden />
        <div className="relative z-10 flex min-h-full flex-1 flex-col">
          <SiteHeader />
          <div id="main" tabIndex={-1} className="flex-1 outline-none">{children}</div>
          <Footer />
        </div>
      </body>
    </html>
  );
}
