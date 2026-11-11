import fs from "fs";
import path from "path";
import crypto from "crypto";
import { PRODUCTS } from "@/data/products";
import { INITIAL_REVIEWS, Review } from "@/data/reviews";
import { Product } from "@/types";

export interface CustomerAddress {
  id: string;
  customerId: string;
  fullName: string;
  mobile: string;
  fullAddress: string;
  district: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  passwordHash: string;
  passwordSalt: string;
  role: "customer" | "admin";
  status: "active" | "suspended";
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  resetToken?: string | null;
  resetTokenExpires?: string | null;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number; // Server-validated price at purchase time
  quantity: number;
  selectedSize?: string;
  selectedMetal?: string;
  subtotal: number;
}

export type OrderStatus =
  | "ORDER PLACED"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT FOR DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "DELIVERY FAILED"
  | "RETURNED";

export type PaymentStatus = "PENDING" | "PAID" | "REFUNDED";

export interface StatusTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  updatedBy?: string;
}

export interface Order {
  id: string; // e.g. MV-20261111-9284
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  promoCode?: string;
  shipping: number;
  giftWrap: boolean;
  giftMessage?: string;
  total: number; // Server-calculated strictly
  deliveryAddress: {
    fullName: string;
    mobile: string;
    fullAddress: string;
    district: string;
    state: string;
    pinCode: string;
  };
  paymentMethod: "COD";
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierPartner?: string;
  trackingNumber?: string;
  adminNotes?: string;
  statusTimeline: StatusTimelineEvent[];
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type DiscountType = "percentage" | "fixed";

export interface DiscountCoupon {
  id: string;
  code: string;
  title: string;
  description?: string;
  type: DiscountType;
  value: number; // % (1-90) or USD base amount
  minOrderValue: number; // USD base amount
  maxDiscountCap?: number | null; // Optional USD cap for % discounts
  appliesTo: string; // "all" or category slug
  usageLimit?: number | null;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductOverride {
  productId: string;
  customPrice?: number;
  discountPercent?: number; // Direct catalog offer 0..80
  inStock?: boolean;
  stockCount?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  updatedAt: string;
}

export type ConciergeStatus = "NEW" | "CONTACTED" | "SCHEDULED" | "COMPLETED" | "ARCHIVED";

export interface ConciergeRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  interest: string;
  preferredDate?: string;
  notes?: string;
  status: ConciergeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  customers: Customer[];
  addresses: CustomerAddress[];
  orders: Order[];
  discounts?: DiscountCoupon[];
  productOverrides?: Record<string, ProductOverride>;
  conciergeRequests?: ConciergeRequest[];
  reviews?: Review[];
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Password hashing utilities using Node.js native crypto scrypt (OWASP approved)
export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    const key = crypto.scryptSync(password, salt, 64);
    const storedBuffer = Buffer.from(hash, "hex");
    return crypto.timingSafeEqual(key, storedBuffer);
  } catch {
    return false;
  }
}

// In-memory cache for ultra-fast response times
let cachedDb: DatabaseSchema | null = null;
let writeQueue = Promise.resolve();

function ensureDbFile(): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    // Initial Seed: Sample Customer & Admin
    const customerSeed = hashPassword("Vendome@2026");
    const adminSeed = hashPassword("AdminVendome@2026");

    const initialData: DatabaseSchema = {
      customers: [
        {
          id: "cust_demo_aurelia",
          fullName: "Lady Aurelia Montgomery",
          email: "aurelia@vendome.com",
          mobile: "9876543210",
          passwordHash: customerSeed.hash,
          passwordSalt: customerSeed.salt,
          role: "customer",
          status: "active",
          createdAt: new Date("2026-01-15T10:00:00Z").toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "cust_admin_master",
          fullName: "Maison Vendôme Curator",
          email: "admin@maisonvendome.com",
          mobile: "9999999999",
          passwordHash: adminSeed.hash,
          passwordSalt: adminSeed.salt,
          role: "admin",
          status: "active",
          createdAt: new Date("2026-01-01T00:00:00Z").toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      addresses: [
        {
          id: "addr_demo_1",
          customerId: "cust_demo_aurelia",
          fullName: "Lady Aurelia Montgomery",
          mobile: "9876543210",
          fullAddress: "12 Avenue Montaigne, Penthouse Suite",
          district: "South Delhi",
          state: "Delhi",
          pinCode: "110001",
          isDefault: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      orders: [
        {
          id: "MV-20261104-8492",
          customerId: "cust_demo_aurelia",
          customerName: "Lady Aurelia Montgomery",
          customerEmail: "aurelia@vendome.com",
          customerMobile: "9876543210",
          items: [
            {
              productId: "prod-riviere",
              slug: "vendome-royal-diamond-riviere",
              name: "The Vendôme Royal Rivière Necklace",
              image: "/images/products/necklace-solitaire-1.jpg",
              price: 94000,
              quantity: 1,
              selectedSize: "16 inch (Standard Choker)",
              selectedMetal: "Platinum 950",
              subtotal: 94000,
            },
          ],
          subtotal: 94000,
          shipping: 0,
          giftWrap: true,
          giftMessage: "To an eternal celebration of love and legacy.",
          total: 94000,
          deliveryAddress: {
            fullName: "Lady Aurelia Montgomery",
            mobile: "9876543210",
            fullAddress: "12 Avenue Montaigne, Penthouse Suite",
            district: "South Delhi",
            state: "Delhi",
            pinCode: "110001",
          },
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          orderStatus: "PROCESSING",
          statusTimeline: [
            {
              status: "ORDER PLACED",
              timestamp: new Date("2026-11-04T10:00:00Z").toISOString(),
              note: "Order placed via Cash on Delivery. Order allocated to Place Vendôme Atelier.",
            },
            {
              status: "CONFIRMED",
              timestamp: new Date("2026-11-04T11:30:00Z").toISOString(),
              note: "Maison Vendôme Client Concierge confirmed the bespoke order.",
            },
            {
              status: "PROCESSING",
              timestamp: new Date("2026-11-05T09:00:00Z").toISOString(),
              note: "Gemological inspection complete. Master setter assembling cathedral prongs.",
            },
          ],
          createdAt: new Date("2026-11-04T10:00:00Z").toISOString(),
          updatedAt: new Date("2026-11-05T09:00:00Z").toISOString(),
        },
      ],
      discounts: getDefaultDiscounts(),
      productOverrides: {},
      conciergeRequests: getDefaultConciergeRequests(),
      reviews: [...INITIAL_REVIEWS],
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

function getDefaultDiscounts(): DiscountCoupon[] {
  const now = new Date("2026-11-01T00:00:00Z").toISOString();
  return [
    {
      id: "disc_vendome_vip",
      code: "VENDOMEVIP",
      title: "VIP Private Salon Privilege",
      description: "10% Maison honorarium across all Haute Joaillerie collections.",
      type: "percentage",
      value: 10,
      minOrderValue: 0,
      maxDiscountCap: null,
      appliesTo: "all",
      usageLimit: null,
      usedCount: 0,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "disc_etoile_10",
      code: "ETOILE10",
      title: "Solitaire & Étoile 10% Honorarium",
      description: "10% welcome privilege on any signature timepiece or jewel.",
      type: "percentage",
      value: 10,
      minOrderValue: 0,
      maxDiscountCap: null,
      appliesTo: "all",
      usageLimit: 500,
      usedCount: 1,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "disc_haute_15",
      code: "HAUTEJOAILLERIE",
      title: "Haute Joaillerie Collector 15% Off",
      description: "Exclusive 15% patron reduction on acquisitions above $25,000.",
      type: "percentage",
      value: 15,
      minOrderValue: 25000,
      maxDiscountCap: null,
      appliesTo: "all",
      usageLimit: 100,
      usedCount: 0,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "disc_bridal_5000",
      code: "BRIDAL5000",
      title: "Royal Bridal Commission Credit",
      description: "$5,000 direct reduction on Bridal Parures & Tiara pieces.",
      type: "fixed",
      value: 5000,
      minOrderValue: 30000,
      maxDiscountCap: null,
      appliesTo: "bridal",
      usageLimit: 50,
      usedCount: 0,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function getDefaultConciergeRequests(): ConciergeRequest[] {
  return [
    {
      id: "conc_seed_1",
      name: "Maharani Gayatri Singhania",
      email: "gayatri.singhania@palace.in",
      phone: "9811044556",
      city: "Mumbai / Delhi Private Suite",
      interest: "The Royal Bridal Parure & Bespoke Tiara",
      preferredDate: "2026-11-24",
      notes: "Requested private viewing with GIA gemologist in South Mumbai.",
      status: "SCHEDULED",
      createdAt: new Date("2026-11-08T12:15:00Z").toISOString(),
      updatedAt: new Date("2026-11-09T09:30:00Z").toISOString(),
    },
    {
      id: "conc_seed_2",
      name: "Vikramaditya Mehta",
      email: "v.mehta@mehtacapital.com",
      phone: "9820155667",
      city: "Paris - 12 Place Vendôme",
      interest: "Unheated Colombian Emerald Acquisition",
      preferredDate: "2026-11-28",
      notes: "Inquiring on custom 18K yellow gold claw mounting.",
      status: "NEW",
      createdAt: new Date("2026-11-10T16:40:00Z").toISOString(),
      updatedAt: new Date("2026-11-10T16:40:00Z").toISOString(),
    },
  ];
}

function ensureSchemaDefaults(db: DatabaseSchema): DatabaseSchema {
  if (!Array.isArray(db.customers)) db.customers = [];
  if (!Array.isArray(db.addresses)) db.addresses = [];
  if (!Array.isArray(db.orders)) db.orders = [];
  if (!Array.isArray(db.discounts)) db.discounts = getDefaultDiscounts();
  if (!db.productOverrides || typeof db.productOverrides !== "object") db.productOverrides = {};
  if (!Array.isArray(db.conciergeRequests)) db.conciergeRequests = getDefaultConciergeRequests();
  if (!Array.isArray(db.reviews)) db.reviews = [...INITIAL_REVIEWS];
  return db;
}

export function readDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    cachedDb = ensureSchemaDefaults(JSON.parse(raw));
    return cachedDb!;
  } catch (error) {
    console.error("Error reading database file, recreating...", error);
    ensureDbFile();
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    cachedDb = ensureSchemaDefaults(JSON.parse(raw));
    return cachedDb!;
  }
}

export async function writeDb(updater: (data: DatabaseSchema) => void): Promise<DatabaseSchema> {
  ensureDbFile();
  // Queue atomic writes so concurrent requests do not overwrite each other
  return new Promise((resolve, reject) => {
    writeQueue = writeQueue.then(async () => {
      try {
        const current = readDb();
        updater(current);

        const tmpFile = `${DB_FILE}.tmp.${Date.now()}.${Math.random().toString(36).substring(7)}`;
        await fs.promises.writeFile(tmpFile, JSON.stringify(current, null, 2), "utf-8");
        await fs.promises.rename(tmpFile, DB_FILE);
        cachedDb = current;
        resolve(current);
      } catch (err) {
        reject(err);
      }
    });
  });
}

// ==========================================
// CUSTOMER REPOSITORY
// ==========================================
export async function findCustomerByEmail(email: string): Promise<Customer | null> {
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  return db.customers.find((c) => c.email.toLowerCase() === normalized) || null;
}

export async function findCustomerById(id: string): Promise<Customer | null> {
  const db = readDb();
  return db.customers.find((c) => c.id === id) || null;
}

export async function createCustomer(data: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  role?: "customer" | "admin";
}): Promise<Customer> {
  const { hash, salt } = hashPassword(data.password);
  const now = new Date().toISOString();
  const newCustomer: Customer = {
    id: `cust_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    fullName: data.fullName.trim(),
    email: data.email.trim().toLowerCase(),
    mobile: data.mobile.trim(),
    passwordHash: hash,
    passwordSalt: salt,
    role: data.role || "customer",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  await writeDb((db) => {
    db.customers.push(newCustomer);
  });

  return newCustomer;
}

export async function updateCustomerProfile(
  id: string,
  updates: Partial<Pick<Customer, "fullName" | "mobile" | "passwordHash" | "passwordSalt" | "resetToken" | "resetTokenExpires">>
): Promise<Customer | null> {
  let updated: Customer | null = null;
  await writeDb((db) => {
    const cust = db.customers.find((c) => c.id === id);
    if (cust) {
      Object.assign(cust, updates, { updatedAt: new Date().toISOString() });
      updated = cust;
    }
  });
  return updated;
}

// ==========================================
// ADDRESS REPOSITORY
// ==========================================
export async function getAddressesByCustomerId(customerId: string): Promise<CustomerAddress[]> {
  const db = readDb();
  return db.addresses.filter((a) => a.customerId === customerId);
}

export async function saveOrUpdateAddress(
  customerId: string,
  data: {
    fullName: string;
    mobile: string;
    fullAddress: string;
    district: string;
    state: string;
    pinCode: string;
    isDefault?: boolean;
  }
): Promise<CustomerAddress> {
  let saved: CustomerAddress | null = null;
  const now = new Date().toISOString();

  await writeDb((db) => {
    const existing = db.addresses.find((a) => a.customerId === customerId && a.isDefault);
    if (existing) {
      existing.fullName = data.fullName;
      existing.mobile = data.mobile;
      existing.fullAddress = data.fullAddress;
      existing.district = data.district;
      existing.state = data.state;
      existing.pinCode = data.pinCode;
      existing.updatedAt = now;
      saved = existing;
    } else {
      const newAddress: CustomerAddress = {
        id: `addr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        customerId,
        fullName: data.fullName,
        mobile: data.mobile,
        fullAddress: data.fullAddress,
        district: data.district,
        state: data.state,
        pinCode: data.pinCode,
        isDefault: true,
        createdAt: now,
        updatedAt: now,
      };
      db.addresses.push(newAddress);
      saved = newAddress;
    }
  });

  return saved!;
}

// ==========================================
// ORDER REPOSITORY
// ==========================================
export async function generateOrderId(): Promise<string> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randNum = Math.floor(1000 + Math.random() * 9000);
  return `MV-${dateStr}-${randNum}`;
}

export async function createOrder(orderData: Omit<Order, "id" | "createdAt" | "updatedAt">): Promise<Order> {
  const id = await generateOrderId();
  const now = new Date().toISOString();

  const newOrder: Order = {
    ...orderData,
    id,
    createdAt: now,
    updatedAt: now,
  };

  await writeDb((db) => {
    db.orders.unshift(newOrder);
  });

  return newOrder;
}

export async function getOrdersByCustomerId(customerId: string): Promise<Order[]> {
  const db = readDb();
  return db.orders.filter((o) => o.customerId === customerId);
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const db = readDb();
  return db.orders.find((o) => o.id === orderId) || null;
}

export async function getAllOrders(): Promise<Order[]> {
  const db = readDb();
  return db.orders;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note: string,
  updatedBy: string = "Maison Vendôme Admin",
  paymentStatus?: PaymentStatus,
  logistics?: {
    courierPartner?: string;
    trackingNumber?: string;
    adminNotes?: string;
  }
): Promise<Order | null> {
  let updatedOrder: Order | null = null;
  const now = new Date().toISOString();

  await writeDb((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (order) {
      order.orderStatus = newStatus;
      if (paymentStatus) {
        order.paymentStatus = paymentStatus;
      }
      if (logistics) {
        if (logistics.courierPartner !== undefined) {
          order.courierPartner = logistics.courierPartner.trim() || undefined;
        }
        if (logistics.trackingNumber !== undefined) {
          order.trackingNumber = logistics.trackingNumber.trim() || undefined;
        }
        if (logistics.adminNotes !== undefined) {
          order.adminNotes = logistics.adminNotes.trim() || undefined;
        }
      }
      order.updatedAt = now;
      order.statusTimeline.push({
        status: newStatus,
        timestamp: now,
        note,
        updatedBy,
      });
      updatedOrder = order;
    }
  });

  return updatedOrder;
}

// ==========================================
// CATALOG PRICING & OVERRIDE ENGINE
// ==========================================
export interface EffectiveProduct extends Product {
  basePrice: number;
  discountPercent: number;
  stockCount?: number;
  isFeatured?: boolean;
}

export function getEffectiveCatalogProducts(): EffectiveProduct[] {
  const db = readDb();
  const overrides = db.productOverrides || {};
  return PRODUCTS.map((prod) => {
    const ov = overrides[prod.id];
    const basePrice = ov?.customPrice && ov.customPrice > 0 ? ov.customPrice : prod.price;
    const discountPercent = Math.max(0, Math.min(80, Math.round(ov?.discountPercent || 0)));
    const effectivePrice =
      discountPercent > 0 ? Math.round(basePrice * (1 - discountPercent / 100)) : basePrice;

    return {
      ...prod,
      basePrice,
      price: effectivePrice,
      originalPrice:
        discountPercent > 0
          ? basePrice
          : ov?.customPrice && ov.customPrice < prod.price
          ? prod.price
          : prod.originalPrice,
      discountPercent,
      inStock: ov?.inStock !== undefined ? ov.inStock : prod.inStock,
      isNew: ov?.isNew !== undefined ? ov.isNew : prod.isNew,
      isFeatured: ov?.isFeatured !== undefined ? ov.isFeatured : Boolean(prod.isHauteJoaillerie),
      stockCount: ov?.stockCount,
    };
  });
}

export async function upsertProductOverride(
  productId: string,
  patch: Partial<Omit<ProductOverride, "productId" | "updatedAt">>
): Promise<ProductOverride> {
  let saved: ProductOverride | null = null;
  const now = new Date().toISOString();

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const current = db.productOverrides![productId] || {
      productId,
      updatedAt: now,
    };
    const next: ProductOverride = {
      ...current,
      ...patch,
      productId,
      updatedAt: now,
    };
    db.productOverrides![productId] = next;
    saved = next;
  });

  return saved!;
}

// ==========================================
// DISCOUNT & PROMO CODE REPOSITORY
// ==========================================
export async function getAllDiscounts(): Promise<DiscountCoupon[]> {
  const db = readDb();
  return db.discounts || [];
}

export async function createDiscount(data: {
  code: string;
  title: string;
  description?: string;
  type: DiscountType;
  value: number;
  minOrderValue?: number;
  maxDiscountCap?: number | null;
  appliesTo?: string;
  usageLimit?: number | null;
  expiresAt?: string | null;
  isActive?: boolean;
}): Promise<DiscountCoupon> {
  const now = new Date().toISOString();
  const coupon: DiscountCoupon = {
    id: `disc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    code: data.code.trim().toUpperCase(),
    title: data.title.trim(),
    description: data.description?.trim() || undefined,
    type: data.type,
    value: data.value,
    minOrderValue: Math.max(0, Number(data.minOrderValue) || 0),
    maxDiscountCap:
      data.maxDiscountCap && Number(data.maxDiscountCap) > 0
        ? Number(data.maxDiscountCap)
        : null,
    appliesTo: data.appliesTo?.trim() || "all",
    usageLimit:
      data.usageLimit && Number(data.usageLimit) > 0 ? Math.floor(Number(data.usageLimit)) : null,
    usedCount: 0,
    expiresAt: data.expiresAt || null,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
    createdAt: now,
    updatedAt: now,
  };

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.discounts!.unshift(coupon);
  });

  return coupon;
}

export async function updateDiscount(
  id: string,
  updates: Partial<Omit<DiscountCoupon, "id" | "createdAt">>
): Promise<DiscountCoupon | null> {
  let updated: DiscountCoupon | null = null;
  const now = new Date().toISOString();

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const target = db.discounts!.find((d) => d.id === id);
    if (target) {
      Object.assign(target, updates, { updatedAt: now });
      if (target.code) target.code = target.code.trim().toUpperCase();
      updated = target;
    }
  });

  return updated;
}

export async function deleteDiscount(id: string): Promise<boolean> {
  let deleted = false;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const before = db.discounts!.length;
    db.discounts = db.discounts!.filter((d) => d.id !== id);
    deleted = db.discounts.length < before;
  });
  return deleted;
}

export function validateDiscountCode(params: {
  code: string;
  items?: Array<{ productId?: string; slug?: string; category?: string; subtotal: number }>;
  subtotal: number;
}): {
  valid: boolean;
  message: string;
  coupon?: DiscountCoupon;
  discountAmount: number;
} {
  const cleanCode = params.code.trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, message: "Please enter a discount code.", discountAmount: 0 };
  }

  const db = readDb();
  const coupon = (db.discounts || []).find((d) => d.code.toUpperCase() === cleanCode);
  if (!coupon) {
    return { valid: false, message: "Invalid or unknown privilege code.", discountAmount: 0 };
  }

  if (!coupon.isActive) {
    return { valid: false, message: "This privilege code is currently paused.", discountAmount: 0 };
  }

  if (coupon.expiresAt) {
    const expTime = new Date(coupon.expiresAt).getTime();
    if (!Number.isNaN(expTime) && Date.now() > expTime) {
      return { valid: false, message: "This privilege code has expired.", discountAmount: 0 };
    }
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return {
      valid: false,
      message: "This privilege code has reached its redemption limit.",
      discountAmount: 0,
    };
  }

  let eligibleSubtotal = Math.max(0, params.subtotal);
  if (coupon.appliesTo !== "all" && params.items && params.items.length > 0) {
    eligibleSubtotal = params.items.reduce((sum, item) => {
      const cat =
        item.category ||
        PRODUCTS.find((p) => p.id === item.productId || p.slug === item.slug)?.category;
      return cat === coupon.appliesTo || item.productId === coupon.appliesTo
        ? sum + Math.max(0, item.subtotal)
        : sum;
    }, 0);

    if (eligibleSubtotal <= 0) {
      return {
        valid: false,
        message: `Code ${coupon.code} applies exclusively to ${coupon.appliesTo} creations.`,
        discountAmount: 0,
      };
    }
  }

  if (coupon.minOrderValue > 0 && eligibleSubtotal < coupon.minOrderValue) {
    return {
      valid: false,
      message: `Minimum eligible order value of $${coupon.minOrderValue.toLocaleString()} required for ${coupon.code}.`,
      discountAmount: 0,
    };
  }

  let discountAmount =
    coupon.type === "percentage"
      ? Math.round(eligibleSubtotal * (coupon.value / 100))
      : Math.round(coupon.value);

  if (coupon.type === "percentage" && coupon.maxDiscountCap && coupon.maxDiscountCap > 0) {
    discountAmount = Math.min(discountAmount, coupon.maxDiscountCap);
  }

  discountAmount = Math.max(0, Math.min(eligibleSubtotal, discountAmount));

  return {
    valid: true,
    message: `${coupon.title} (${coupon.type === "percentage" ? `${coupon.value}%` : `$${coupon.value.toLocaleString()}`} off) applied.`,
    coupon,
    discountAmount,
  };
}

export async function incrementDiscountUsage(code: string): Promise<void> {
  const cleanCode = code.trim().toUpperCase();
  if (!cleanCode) return;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const coupon = db.discounts!.find((d) => d.code.toUpperCase() === cleanCode);
    if (coupon) {
      coupon.usedCount = (coupon.usedCount || 0) + 1;
      coupon.updatedAt = new Date().toISOString();
    }
  });
}

// ==========================================
// CUSTOMER MANAGEMENT (ADMIN)
// ==========================================
export async function getAllCustomers(): Promise<Customer[]> {
  const db = readDb();
  return db.customers;
}

export async function getAllAddresses(): Promise<CustomerAddress[]> {
  const db = readDb();
  return db.addresses;
}

export async function updateCustomerAdminFields(
  customerId: string,
  updates: Partial<Pick<Customer, "status" | "role" | "lastLoginAt">>
): Promise<Customer | null> {
  let updated: Customer | null = null;
  await writeDb((db) => {
    const cust = db.customers.find((c) => c.id === customerId);
    if (cust) {
      Object.assign(cust, updates, { updatedAt: new Date().toISOString() });
      updated = cust;
    }
  });
  return updated;
}

// ==========================================
// REVIEWS REPOSITORY
// ==========================================
export async function getAllReviews(): Promise<Review[]> {
  const db = readDb();
  return db.reviews || [...INITIAL_REVIEWS];
}

export async function addReviewToDb(review: Review): Promise<Review> {
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.reviews!.unshift(review);
  });
  return review;
}

export async function updateReviewStatusInDb(
  id: string,
  status: "approved" | "pending"
): Promise<Review | null> {
  let updated: Review | null = null;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const target = db.reviews!.find((r) => r.id === id);
    if (target) {
      target.status = status;
      updated = target;
    }
  });
  return updated;
}

export async function deleteReviewFromDb(id: string): Promise<boolean> {
  let deleted = false;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const before = db.reviews!.length;
    db.reviews = db.reviews!.filter((r) => r.id !== id);
    deleted = db.reviews.length < before;
  });
  return deleted;
}

// ==========================================
// VIP CONCIERGE INQUIRIES REPOSITORY
// ==========================================
export async function getAllConciergeRequests(): Promise<ConciergeRequest[]> {
  const db = readDb();
  return db.conciergeRequests || [];
}

export async function createConciergeRequest(data: {
  name: string;
  email: string;
  phone: string;
  city: string;
  interest: string;
  preferredDate?: string;
  notes?: string;
}): Promise<ConciergeRequest> {
  const now = new Date().toISOString();
  const req: ConciergeRequest = {
    id: `conc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: data.name.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    city: data.city.trim(),
    interest: data.interest.trim(),
    preferredDate: data.preferredDate?.trim() || undefined,
    notes: data.notes?.trim() || undefined,
    status: "NEW",
    createdAt: now,
    updatedAt: now,
  };

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.conciergeRequests!.unshift(req);
  });

  return req;
}

export async function updateConciergeRequest(
  id: string,
  updates: Partial<Pick<ConciergeRequest, "status" | "notes">>
): Promise<ConciergeRequest | null> {
  let updated: ConciergeRequest | null = null;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const target = db.conciergeRequests!.find((c) => c.id === id);
    if (target) {
      Object.assign(target, updates, { updatedAt: new Date().toISOString() });
      updated = target;
    }
  });
  return updated;
}

export async function deleteConciergeRequest(id: string): Promise<boolean> {
  let deleted = false;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const before = db.conciergeRequests!.length;
    db.conciergeRequests = db.conciergeRequests!.filter((c) => c.id !== id);
    deleted = db.conciergeRequests.length < before;
  });
  return deleted;
}

