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
  | "Platinum 950"
  | "18K White Gold"
  | "18K Yellow Gold"
  | "18K Rose Gold";

export type GemstoneType =
  | "D-Flawless Diamond"
  | "Colombian Emerald"
  | "Ceylon Royal Sapphire"
  | "Burmese Pigeon Blood Ruby"
  | "South Sea Golden Pearl";

export interface Product {
  id: string;
  slug: string;
  name: string;
  frenchTitle: string;
  collection: string;
  category: CategorySlug | string;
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

