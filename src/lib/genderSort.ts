import { Product } from "@/types";
import { GenderFilter } from "@/context/GenderContext";

const GIRLISH_PATTERN =
  /champagne|pearl|bow|ribbon|butterfly|tulip|heart|crescent|moon|starfish|croissant|shell|pink|blush|choker|lariat|infinity|droplet|dome|wave|zigzag|hexagon|resin|cameo|wing/i;

/**
 * Computes a priority rank so that when the Female edit is active,
 * warm champagne-tone & feminine pieces always surface ahead of neutral/unisex silhouettes.
 */
export function getFemalePriorityScore(p: Product): number {
  const g = (p.gender || "unisex").toLowerCase();
  const text = `${p.name} ${p.metal || ""} ${p.gemstone || ""} ${p.shortDescription || ""}`;
  const isChampagne = /champagne|resin|pearl/i.test(`${p.metal || ""} ${p.gemstone || ""}`);
  const isGirlish = GIRLISH_PATTERN.test(text);

  if (g === "female" && isChampagne) return 5;
  if (g === "female" && isGirlish) return 4;
  if (g === "female") return 3;
  if (isChampagne || isGirlish) return 2;
  return 1;
}

export function sortProductsForGender(products: Product[], gender: GenderFilter): Product[] {
  if (gender !== "female") return products;
  return [...products].sort((a, b) => getFemalePriorityScore(b) - getFemalePriorityScore(a));
}
