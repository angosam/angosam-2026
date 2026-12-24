import { Bebas_Neue, Cinzel, Great_Vibes, Montserrat, Playfair_Display, Yellowtail } from "next/font/google";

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

export const yellowtail = Yellowtail({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-yellowtail",
});

/** Display sans for headlines and the ANGOSAM wordmark (single weight). */
export const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});

export const fontVariables = [playfair, cinzel, vibes, montserrat, yellowtail, bebas]
  .map((f) => f.variable)
  .join(" ");

/** Family strings for canvas `ctx.font`. */
export const F = {
  playfair: playfair.style.fontFamily,
  cinzel: cinzel.style.fontFamily,
  vibes: vibes.style.fontFamily,
  mont: montserrat.style.fontFamily,
  brush: yellowtail.style.fontFamily,
  display: bebas.style.fontFamily,
};
