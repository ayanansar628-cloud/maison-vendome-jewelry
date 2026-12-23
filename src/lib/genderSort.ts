import { Product } from "@/types";
import { GenderFilter } from "@/context/GenderContext";

const GIRLISH_BRIGHT_PATTERN =
  /bow|ribbon|butterfly|tulip|crescent|moon|starfish|croissant|shell|pearl|blush|lariat|infinity|droplet|dome|wave|zigzag|hexagon|resin|teardrop|dainty|ice-blue|pink|choker|crystal wing|halo/i;

const DARK_GOTHIC_PATTERN = /crimson|blood|thorn|skull|viper|widow|spider|enamel|obsidian|dark|cameo/i;

/**
 * Computes a priority rank so that when the Female edit is active,
 * warm champagne-tone & bright dainty feminine pieces always surface ahead of darker or unisex pieces.
 */
export function getFemalePriorityScore(p: Product): number {
  const g = (p.gender || "unisex").toLowerCase();
  const text = `${p.name} ${p.metal || ""} ${p.gemstone || ""} ${p.shortDescription || ""}`;
  const isChampagneOrPastel = /champagne|resin|pearl|blush|ice-blue/i.test(
    `${p.name} ${p.metal || ""} ${p.gemstone || ""}`
  );
  const isBrightGirlish = GIRLISH_BRIGHT_PATTERN.test(text);
  const isDarkGothic = DARK_GOTHIC_PATTERN.test(text);

  if (g === "female" && isChampagneOrPastel && !isDarkGothic) return 7;
  if (g === "female" && isBrightGirlish && !isDarkGothic) return 6;
  if (g === "female" && !isDarkGothic) return 5;
  if (g === "female") return 3;
  if (isChampagneOrPastel || isBrightGirlish) return 2;
  return 1;
}

export function sortProductsForGender(products: Product[], gender: GenderFilter): Product[] {
  if (gender !== "female") return products;
  return [...products].sort((a, b) => getFemalePriorityScore(b) - getFemalePriorityScore(a));
}
