import { Cinzel, Great_Vibes, Montserrat, Playfair_Display } from "next/font/google";

export const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});
export const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
});
export const vibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-vibes",
});
export const montserrat = Montserrat({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-montserrat",
});

export const fontVariables = [playfair, cinzel, vibes, montserrat]
  .map((f) => f.variable)
  .join(" ");

/** Family strings for canvas `ctx.font`. */
export const F = {
  playfair: playfair.style.fontFamily,
  cinzel: cinzel.style.fontFamily,
  vibes: vibes.style.fontFamily,
  mont: montserrat.style.fontFamily,
};
