export type CategorySlug =
  | "rings"
  | "pendents-chains"
  | "earphones"
  | "bracelet"
  | "ear-accessories"
  | "caps"
  | "belts"
  | "keychains"
  | "exclusive"
  // Legacy support for demo items
  | "necklaces"
  | "earrings"
  | "bracelets"
  | "bangles"
  | "bridal"
  | "diamonds"
  | "gold"
  | "new-arrivals";

export type MetalType =
  | "316L Stainless Steel"
  | "Anti-Tarnish Alloy"
  | "Mirror Chrome Finish"
  | "Obsidian Gunmetal Alloy"
  | "Champagne-Tone Plated Alloy";

export type GemstoneType =
  | "Faceted Cubic Zirconia"
  | "Crimson Crystal Stone"
  | "Deep Forest Crystal"
  | "Deep Cobalt Crystal"
  | "Lustrous Pearl-Finish Bead"
  | "Sculpted Metal (Unset)";

export type GenderTarget = "male" | "female" | "unisex";

export interface Product {
  id: string;
  slug: string;
  name: string;
  frenchTitle: string;
  collection: string;
  category: CategorySlug | string;
  gender?: GenderTarget;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  isNew?: boolean;
  isBestseller?: boolean;
  isHauteJoaillerie?: boolean;
  isExclusive?: boolean;
  shortDescription: string;
  description: string;
  story: string;
  gemstone: GemstoneType | string;
  metal: MetalType | string;
  caratWeight: string;
  clarity: string;
  colorGrade: string;
  cut: string;
  dimensions: string;
  weight: string;
  certificate: string;
  availableSizes?: string[];
  inStock: boolean;
  sku?: string;
  discountPercent?: number;
  stockCount?: number | null;
  availabilityStatus?: "available" | "out_of_stock" | "sold" | "unsold";
  published?: boolean;
  archived?: boolean;
  isFeatured?: boolean;
  isCustom?: boolean;
  primaryImage: string;
  secondaryImage: string;
  galleryImages: string[];
  videoUrl?: string;
  videoPoster?: string;
  tryOnAsset?: string;
  tryOnType?: "necklace" | "ring" | "bracelet" | "earrings";
}

export interface Category {
  id: string;
  slug: CategorySlug | string;
  name: string;
  frenchName: string;
  subtitle: string;
  description: string;
  image: string;
  itemCount: number;
  featuredBadge?: string;
  gender?: GenderTarget;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedMetal?: string;
  engraving?: string;
}

export interface ClientAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  shippingAddress: ClientAddress;
  deliveryMethod: "armored" | "express" | "salon";
  paymentMethod: "card" | "applepay" | "concierge_wire";
  status: "In Atelier" | "Secured in Vault" | "In Transit" | "Delivered";
  trackingCode: string;
  giftWrapping: boolean;
  giftMessage?: string;
}

export type Currency = "USD" | "INR" | "EUR" | "GBP" | "JPY";

