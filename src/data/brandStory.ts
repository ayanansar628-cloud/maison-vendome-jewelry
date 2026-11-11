export interface CraftStage {
  number: string;
  title: string;
  frenchTitle: string;
  duration: string;
  description: string;
  image: string;
  quote: string;
}

export const CRAFT_STAGES: CraftStage[] = [
  {
    number: "01",
    title: "The Gouache & Initial Vision",
    frenchTitle: "Le Gouaché & Le Dessin",
    duration: "4 to 6 Weeks",
    description:
      "Every masterpiece begins on black Canson paper. Our master designers apply gouache watercolours with single-hair brushes to calculate light reflection, stone geometry, and chromatic balance long before gold is touched.",
    image: "/images/atelier/stage-gouache.jpg",
    quote: "Before the diamond exists in metal, it must exist in light on paper.",
  },
  {
    number: "02",
    title: "Gemological Selection & Sourcing",
    frenchTitle: "La Sélection Gemmologique",
    duration: "Up to 3 Years",
    description:
      "Our gemologists evaluate fewer than 1 in 10,000 diamonds. We seek not merely technical purity, but that indefinable soul—an unheated royal blue, a glowing pigeon-blood red, or the crystalline fire of a Type IIa diamond.",
    image: "/images/atelier/stage-gemstones.jpg",
    quote: "We do not fit the stone to the design; we bow the design to the stone's majesty.",
  },
  {
    number: "03",
    title: "Sculpting the Wax & Lost-Wax Casting",
    frenchTitle: "La Sculpture sur Cire",
    duration: "80+ Hours",
    description:
      "The jeweler carves green jewellery wax under a binocular microscope to create the exact three-dimensional architecture. Hand-sculpted wax molds ensure that internal galleries allow maximum light to reach the pavilions of the gems.",
    image: "/images/atelier/stage-sculpting.jpg",
    quote: "Sculpted by hand to create negative space where daylight becomes the primary gemstone.",
  },
  {
    number: "04",
    title: "Micro-Setting Under Binocular Optics",
    frenchTitle: "Le Sertissage de Haute Précision",
    duration: "120+ Hours",
    description:
      "Our master setters work at 40x magnification. Using hardened steel gravers, they carve beads of platinum less than 0.2mm wide to cradle each diamond securely while rendering the metal virtually invisible.",
    image: "/images/atelier/stage-setting.jpg",
    quote: "A millimeter in high jewellery is an empire. Our tolerances are measured in microns.",
  },
  {
    number: "05",
    title: "Hand-Mirror Polishing & Maison Hallmark",
    frenchTitle: "Le Polissage Miroir & Le Poinçon",
    duration: "40+ Hours",
    description:
      "Using woven cotton threads and diamond paste, our polishers buff every inaccessible angle, interior strut, and prong. Finally, the official French State hallmark and the Maison Vendôme maker's mark are struck into the metal.",
    image: "/images/atelier/stage-polishing.jpg",
    quote: "When complete, the jewel feels like silk upon the skin and liquid light to the eye.",
  },
];

export const BRAND_STATS = [
  { value: "1894", label: "Founded Place Vendôme", subtext: "Over 130 years of French savoir-faire" },
  { value: "100%", label: "Conflict-Free & Certified", subtext: "Kimberley Process & RJC Chain-of-Custody" },
  { value: "Type IIa", label: "Rarest Diamond Quality", subtext: "Less than 1.5% of earth's diamonds qualify" },
  { value: "Bespoke", label: "Private Joaillier Salon", subtext: "One-of-one commissions by appointment" },
];

