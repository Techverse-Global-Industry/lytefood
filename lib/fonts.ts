import { Hanken_Grotesk, Young_Serif } from "next/font/google";

/** Headlines and dish names: sturdy and warm, like a painted restaurant sign. */
export const headlineFont = Young_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-young-serif",
  display: "swap",
});

/** Everything else, at 400, 500 and 600, from one variable file. */
export const bodyFont = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

export const fontVariables = `${headlineFont.variable} ${bodyFont.variable}`;
