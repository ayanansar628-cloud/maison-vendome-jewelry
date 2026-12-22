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
    title: "Concept Sketch & Silhouette",
    frenchTitle: "BRUIN Design Lab",
    duration: "Design Phase",
    description:
      "Every BRUIN release begins with proportion studies focused on daily wearability—balancing bold streetwear silhouettes for men with crisp layered proportions for women.",
    image: "/images/atelier/stage-gouache.jpg",
    quote: "Designed for everyday wear with standout sculptural character.",
  },
  {
    number: "02",
    title: "Grade-Selected Anti-Tarnish Metals",
    frenchTitle: "BRUIN Materials",
    duration: "Material Prep",
    description:
      "We build with 316L stainless steel, oxidized zinc alloy, mirror-chrome plating, and warm champagne finishes paired with bright cubic zirconia and hand-set glass crystals.",
    image: "/images/atelier/stage-gemstones.jpg",
    quote: "Built to hold its finish through rain, heat, and late nights.",
  },
  {
    number: "03",
    title: "Precision Die-Casting & Detail Relief",
    frenchTitle: "BRUIN Forming",
    duration: "Precision Craft",
    description:
      "Deep gothic engravings, smooth inner bands, and clean box-chain links are molded with tight tolerances so heavy-look hardware feels comfortable from morning to night.",
    image: "/images/atelier/stage-sculpting.jpg",
    quote: "Detailed reliefs outside, skin-friendly smoothness inside.",
  },
  {
    number: "04",
    title: "Protective Finish & Stone Setting",
    frenchTitle: "BRUIN Finishing",
    duration: "Electro-Coat",
    description:
      "Each piece receives an even mirror, blackened, or champagne tone coating and secure bezel/prong crystal seating before multi-point tumbling and inspection.",
    image: "/images/atelier/stage-setting.jpg",
    quote: "Crisp light reflection at an honest everyday price.",
  },
  {
    number: "05",
    title: "Quality Inspection & Pouch Pack",
    frenchTitle: "BRUIN Standard",
    duration: "Ready to Ship",
    description:
      "Every chain clasp, ring shank, and surface polish is inspected by our India dispatch team and packed inside a protective BRUIN box and drawstring pouch.",
    image: "/images/atelier/stage-polishing.jpg",
    quote: "Cleanly packed in a protective BRUIN box & pouch for every order.",
  },
];

export const BRAND_STATS = [
  { value: "316L", label: "Stainless Steel & Alloy", subtext: "Sweat-resistant & everyday durable finish" },
  { value: "100%", label: "Anti-Tarnish Coating", subtext: "Built for Indian weather & daily layering" },
  { value: "₹199+", label: "Accessible Everyday Drops", subtext: "Minimalist chains, heavy rings & crystals" },
  { value: "Box+Pouch", label: "Protective Packaging", subtext: "Delivered nationwide with Partial COD option" },
];
