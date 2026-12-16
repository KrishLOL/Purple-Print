import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";

// Display face for headings: a grotesque with a little personality at large
// sizes, still tidy at 14px. Body and mono come from the same family (Geist)
// so numbers in tables and running text share proportions.
export const fontHeading = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-heading-face",
  display: "swap",
});

export const fontBody = Geist({
  subsets: ["latin"],
  variable: "--font-body-face",
  display: "swap",
});

export const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-face",
  display: "swap",
});
