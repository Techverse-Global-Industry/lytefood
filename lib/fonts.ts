import { Gabarito, Hanken_Grotesk } from "next/font/google";

export const headlineFont = Gabarito({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-gabarito",
  display: "swap",
});

export const bodyFont = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-hanken",
  display: "swap",
});

export const fontVariables = `${headlineFont.variable} ${bodyFont.variable}`;
