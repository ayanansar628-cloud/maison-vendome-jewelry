import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { put as putBlob, head as headBlob } from "@vercel/blob";
import { isS3DbConfigured, headDbInS3, readDbFromS3, writeDbToS3 } from "./s3-db";
import { PRODUCTS } from "@/data/products";
import { CATEGORIES } from "@/data/categories";
import bruinCatalogData from "@/data/bruinCatalog.json";
import { INITIAL_REVIEWS, Review } from "@/data/reviews";
import { Category, Product } from "@/types";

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
  marketingOptIn?: boolean;
  notes?: string;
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

export type PaymentStatus = "PENDING" | "PARTIAL" | "PAID" | "REFUNDED";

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
  paymentMethod: "COD" | "RAZORPAY" | "PARTIAL_COD";
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  amountPaidINR?: number;
  balanceDueINR?: number;
  orderStatus: OrderStatus;
  courierPartner?: string;
  trackingNumber?: string;
  trackingUrl?: string;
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
  productIds?: string[]; // Optional specific product IDs / slugs
  usageLimit?: number | null;
  usedCount: number;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductAvailabilityStatus = "available" | "out_of_stock" | "sold" | "unsold";

export interface ProductOverride {
  productId: string;
  name?: string;
  frenchTitle?: string;
  collection?: string;
  shortDescription?: string;
  description?: string;
  story?: string;
  category?: Product["category"];
  gender?: Product["gender"];
  sku?: string;
  customPrice?: number;
  originalPriceOverride?: number;
  discountPercent?: number; // Direct catalog offer 0..90
  inStock?: boolean;
  stockCount?: number;
  availabilityStatus?: ProductAvailabilityStatus;
  published?: boolean;
  archived?: boolean;
  deleted?: boolean;
  galleryImages?: string[];
  primaryImage?: string;
  secondaryImage?: string;
  metal?: string;
  weight?: string;
  gemstone?: string;
  caratWeight?: string;
  clarity?: string;
  colorGrade?: string;
  cut?: string;
  dimensions?: string;
  certificate?: string;
  isFeatured?: boolean;
  isNew?: boolean;
  updatedAt: string;
}

export interface CustomProduct extends Product {
  sku?: string;
  basePrice?: number;
  discountPercent?: number;
  stockCount?: number;
  availabilityStatus?: ProductAvailabilityStatus;
  published: boolean;
  archived?: boolean;
  isCustom: true;
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRecord extends Category {
  published: boolean;
  sortOrder?: number;
  isCustom?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CommunicationRecipientRecord {
  customerId: string;
  name: string;
  target: string;
  status: string;
  providerMessageId?: string;
  error?: string;
}

export interface CommunicationLog {
  id: string;
  channel: "email" | "whatsapp";
  segment: string;
  subject: string;
  body: string;
  contentHash: string;
  discountCode?: string;
  productId?: string;
  totalTargeted: number;
  sentCount: number;
  skippedOptOutCount: number;
  skippedDuplicateCount: number;
  failedCount: number;
  unconfiguredCount: number;
  recipients: CommunicationRecipientRecord[];
  createdBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType:
  | "product"
  | "category"
  | "order"
  | "customer"
  | "discount"
  | "settings"
  | "communication"
  | "import_export";
  entityId?: string;
  summary: string;
  actor: string;
  details?: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  storeAddress: string;
  announcementBanner: string;
  defaultCurrency: "USD" | "INR" | "EUR" | "GBP";
  codEnabled: boolean;
  lowStockThreshold: number;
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
  customProducts?: CustomProduct[];
  categories?: CategoryRecord[];
  communicationLogs?: CommunicationLog[];
  auditLogs?: AuditLogEntry[];
  settings?: StoreSettings;
  conciergeRequests?: ConciergeRequest[];
  reviews?: Review[];
  dec23BatchSeeded?: boolean;
}

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
function isDirWritable(dir: string): boolean {
  try {
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

const IS_EPHEMERAL_SERVERLESS = Boolean(
  process.env.VERCEL ||
    process.env.VERCEL_ENV ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.AWS_EXECUTION_ENV ||
    !isDirWritable(BUNDLED_DATA_DIR)
);
const RUNTIME_DATA_DIR = IS_EPHEMERAL_SERVERLESS
  ? path.join(os.tmpdir(), "maison-vendome-data")
  : BUNDLED_DATA_DIR;

export function getUploadProductsDir(): string {
  return path.join(RUNTIME_DATA_DIR, "uploads", "products");
}

export function getBundledUploadProductsDir(): string {
  return path.join(BUNDLED_DATA_DIR, "uploads", "products");
}

export function getUploadVideosDir(): string {
  return path.join(RUNTIME_DATA_DIR, "uploads", "videos");
}

export function getBundledUploadVideosDir(): string {
  return path.join(BUNDLED_DATA_DIR, "uploads", "videos");
}

const DB_DIR = RUNTIME_DATA_DIR;
const DB_FILE = path.join(DB_DIR, "db.json");
const BUNDLED_DB_FILE = path.join(BUNDLED_DATA_DIR, "db.json");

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
    if (IS_EPHEMERAL_SERVERLESS && fs.existsSync(BUNDLED_DB_FILE)) {
      fs.copyFileSync(BUNDLED_DB_FILE, DB_FILE);
      return;
    }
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
          id: "BR-20261204-1001",
          customerId: "cust_demo_ananya",
          customerName: "Ananya Sharma",
          customerEmail: "ananya@example.in",
          customerMobile: "9876543210",
          items: [
            {
              productId: "mv-custom-bruin-001",
              slug: "barbed-thorn-steel-band-ring",
              name: "Barbed Thorn Steel Band Ring",
              image: "/images/bruin-products/ring-01.jpg",
              price: 2.3,
              quantity: 1,
              selectedSize: "Standard",
              selectedMetal: "316L Stainless Steel",
              subtotal: 2.3,
            },
          ],
          subtotal: 2.3,
          shipping: 1.1445,
          giftWrap: false,
          giftMessage: "Excited for my everyday BRUIN drop.",
          total: 3.4445,
          deliveryAddress: {
            fullName: "Ananya Sharma",
            mobile: "9876543210",
            fullAddress: "B-14 Linking Road, Bandra West",
            district: "Mumbai Suburban",
            state: "Maharashtra",
            pinCode: "400050",
          },
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          orderStatus: "PROCESSING",
          statusTimeline: [
            {
              status: "ORDER PLACED",
              timestamp: new Date("2026-12-04T10:00:00Z").toISOString(),
              note: "Order placed via Cash on Delivery. Assigned for dispatch.",
            },
            {
              status: "CONFIRMED",
              timestamp: new Date("2026-12-04T11:30:00Z").toISOString(),
              note: "BRUIN support team confirmed the order details.",
            },
            {
              status: "PROCESSING",
              timestamp: new Date("2026-12-05T09:00:00Z").toISOString(),
              note: "Quality inspection complete. Packing in BRUIN box & pouch.",
            },
          ],
          createdAt: new Date("2026-12-04T10:00:00Z").toISOString(),
          updatedAt: new Date("2026-12-05T09:00:00Z").toISOString(),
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
      id: "disc_bruin_vip",
      code: "BRUINVIP",
      title: "BRUIN Member 10% Off",
      description: "10% savings across all BRUIN collections.",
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
      id: "disc_bruin_15",
      code: "BRUIN15",
      title: "BRUIN Bundle 15% Off",
      description: "15% off on orders above ₹1,500.",
      type: "percentage",
      value: 15,
      minOrderValue: 17.341,
      maxDiscountCap: null,
      appliesTo: "all",
      usageLimit: 500,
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
      name: "Riya Deshmukh",
      email: "riya.deshmukh@example.in",
      phone: "9811044556",
      city: "Mumbai, Maharashtra",
      interest: "Bulk Gifting Set & Pendant Chains",
      preferredDate: "2026-12-26",
      notes: "Requested bulk pricing for 10 gift pouches and chains.",
      status: "SCHEDULED",
      createdAt: new Date("2026-12-08T12:15:00Z").toISOString(),
      updatedAt: new Date("2026-12-09T09:30:00Z").toISOString(),
    },
    {
      id: "conc_seed_2",
      name: "Aryan Kapoor",
      email: "aryan.kapoor@example.in",
      phone: "9820155667",
      city: "New Delhi, Delhi",
      interest: "Ring Sizing & Anti-Tarnish Care Inquiry",
      preferredDate: "2026-12-28",
      notes: "Checking adjustable band fit before ordering 4 statement rings.",
      status: "NEW",
      createdAt: new Date("2026-12-10T16:40:00Z").toISOString(),
      updatedAt: new Date("2026-12-10T16:40:00Z").toISOString(),
    },
  ];
}

function getDefaultCategories(): CategoryRecord[] {
  const now = new Date().toISOString();
  return CATEGORIES.map((cat, idx) => ({
    ...cat,
    published: true,
    sortOrder: idx,
    isCustom: false,
    createdAt: now,
    updatedAt: now,
  }));
}

function getDefaultStoreSettings(): StoreSettings {
  return {
    storeName: "BRUIN",
    contactEmail: "support@bruin.co.in",
    contactPhone: "+91 8829015069",
    storeAddress: "BRUIN India • https://bruin.co.in",
    announcementBanner:
      "Minimum Order Value ₹199 • Delivery ₹99 • Partially COD Available across India.",
    defaultCurrency: "INR",
    codEnabled: true,
    lowStockThreshold: 2,
    updatedAt: new Date().toISOString(),
  };
}

function ensureSchemaDefaults(db: DatabaseSchema): DatabaseSchema {
  if (!Array.isArray(db.customers)) db.customers = [];
  for (const c of db.customers) {
    if (c.marketingOptIn === undefined) c.marketingOptIn = true;
  }
  if (!Array.isArray(db.addresses)) db.addresses = [];
  if (!Array.isArray(db.orders)) db.orders = [];
  if (!Array.isArray(db.discounts)) db.discounts = getDefaultDiscounts();
  if (!db.productOverrides || typeof db.productOverrides !== "object") db.productOverrides = {};
  if (!Array.isArray(db.customProducts)) db.customProducts = [];
  const legacyCategories = ["necklaces", "earrings", "bangles", "bridal", "diamonds", "gold", "new-arrivals"];
  const hasLegacy = (db.categories || []).some((c) => legacyCategories.includes(c.slug));
  if (!Array.isArray(db.categories) || db.categories.length === 0 || hasLegacy) {
    db.categories = getDefaultCategories();
  } else {
    // Keep non-custom categories synced with updated clean BRUIN descriptions & gender metadata
    const catDefaults = new Map(CATEGORIES.map((c) => [c.slug, c]));
    db.categories = db.categories.map((cat) => {
      if (cat.isCustom) return cat;
      const clean = catDefaults.get(cat.slug);
      if (!clean) return cat;
      return {
        ...cat,
        frenchName: clean.frenchName,
        subtitle: clean.subtitle,
        description: clean.description,
        gender: clean.gender,
      };
    });
  }

  // Safe in-memory/S3 catalog cleanup migration: refresh editorial/gender/material fields on bundled BRUIN items
  const cleanCatalogById = new Map((bruinCatalogData as unknown as Product[]).map((p) => [p.id, p]));
  for (const prod of db.customProducts) {
    const clean = cleanCatalogById.get(prod.id);
    if (!clean) continue;
    const needsClean =
      !prod.gender ||
      /18K|Platinum|D-Flawless|Maison|Vend[ôo]me|Atelier|Ruby|Emerald|Sapphire|Sterling/i.test(
        `${prod.metal || ""} ${prod.gemstone || ""} ${prod.collection || ""} ${prod.frenchTitle || ""} ${prod.description || ""}`
      );
    if (needsClean) {
      prod.gender = clean.gender;
      prod.name = clean.name;
      prod.frenchTitle = clean.frenchTitle;
      prod.collection = clean.collection;
      prod.shortDescription = clean.shortDescription;
      prod.description = clean.description;
      prod.story = clean.story;
      prod.metal = clean.metal;
      prod.gemstone = clean.gemstone;
      prod.caratWeight = clean.caratWeight;
      prod.clarity = clean.clarity;
      prod.colorGrade = clean.colorGrade;
      prod.cut = clean.cut;
      prod.certificate = clean.certificate;
    }
  }

  // Auto-seed Dec 23 catalog batch (mv-custom-bruin-065 .. 138) & sync category reassignments
  const cleanById = new Map((bruinCatalogData as unknown as CustomProduct[]).map((p) => [p.id, p]));
  const existingCustomIds = new Set(db.customProducts.map((p) => p.id));
  for (const existingProd of db.customProducts) {
    const cleanMatch = cleanById.get(existingProd.id);
    if (cleanMatch && cleanMatch.category === "exclusive" && existingProd.category === "belts") {
      existingProd.category = "exclusive";
      existingProd.frenchTitle = cleanMatch.frenchTitle;
      existingProd.isFeatured = cleanMatch.isFeatured;
    }
  }
  for (const clean of bruinCatalogData as unknown as CustomProduct[]) {
    if (existingCustomIds.has(clean.id)) continue;
    if (db.productOverrides?.[clean.id]?.deleted) continue;
    db.customProducts.push({
      ...clean,
      isCustom: true,
    });
  }
  db.dec23BatchSeeded = true;
  if (db.discounts.some((d) => d.code === "VENDOMEVIP" || d.code === "HAUTEJOAILLERIE")) {
    db.discounts = getDefaultDiscounts();
  } else {
    for (const d of db.discounts) {
      if (d.id === "disc_bruin_15" && d.minOrderValue === 1500) {
        d.minOrderValue = 17.341;
      }
    }
  }
  if (!Array.isArray(db.communicationLogs)) db.communicationLogs = [];
  if (!Array.isArray(db.auditLogs)) db.auditLogs = [];
  if (!db.settings || typeof db.settings !== "object") {
    db.settings = getDefaultStoreSettings();
  }
  if (!Array.isArray(db.conciergeRequests)) db.conciergeRequests = getDefaultConciergeRequests();
  if (!Array.isArray(db.reviews)) db.reviews = [...INITIAL_REVIEWS];
  return db;
}

const BLOB_DB_PATH = "db/maison-vendome-db.json";

let lastKnownEtag = "";
let lastKnownS3Etag = "";
let lastS3CheckedAt = 0;
let blobDisabledUntil = 0;

export async function syncDbFromBlob(force = false): Promise<DatabaseSchema | null> {
  // 1. PRIMARY: Permanent AWS S3 database in eu-north-1
  if (isS3DbConfigured()) {
    // Serve warm in-memory DB for 12s between non-forced reads to prevent S3 latency on every page/API click
    if (!force && cachedDb && Date.now() - lastS3CheckedAt < 12_000) {
      return cachedDb;
    }
    try {
      const remoteEtag = await headDbInS3();
      lastS3CheckedAt = Date.now();
      if (!remoteEtag) {
        // Bucket exists but db/bruin-db.json not initialized yet — keep bundled DB
        return cachedDb;
      }
      if (!force && cachedDb && lastKnownS3Etag && remoteEtag === lastKnownS3Etag) {
        return cachedDb;
      }
      const fetched = await readDbFromS3();
      if (fetched?.data && typeof fetched.data === "object") {
        const remoteDb = fetched.data as DatabaseSchema;
        ensureSchemaDefaults(remoteDb);
        cachedDb = remoteDb;
        if (fetched.etag) lastKnownS3Etag = fetched.etag;
        try {
          ensureDbFile();
          await fs.promises.writeFile(DB_FILE, JSON.stringify(remoteDb, null, 2), "utf-8");
        } catch {}
        return cachedDb;
      }
    } catch (s3Err: any) {
      if (s3Err?.digest !== "HANGING_PROMISE_REJECTION") {
        console.warn("syncDbFromS3 non-fatal warning:", s3Err?.message || s3Err);
      }
    }
    return cachedDb;
  }

  // 2. FALLBACK: Vercel Blob (only if S3 is not configured)
  if (!process.env.BLOB_READ_WRITE_TOKEN) return cachedDb;
  if (!force && Date.now() < blobDisabledUntil) return cachedDb;

  try {
    const details = await headBlob(BLOB_DB_PATH).catch(() => null);
    if (!details?.url) {
      blobDisabledUntil = Date.now() + 10 * 60 * 1000;
      return cachedDb;
    }

    // If cached in memory and ETag is identical, data is already fresh!
    if (!force && cachedDb && details.etag && details.etag === lastKnownEtag) {
      return cachedDb;
    }

    const fetchTarget = details.downloadUrl || `${details.url}?download=1&_t=${Date.now()}`;
    const res = await fetch(fetchTarget, {
      cache: "no-store",
      signal: AbortSignal.timeout(900),
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
    if (!res.ok) {
      blobDisabledUntil = Date.now() + 10 * 60 * 1000;
      return cachedDb;
    }

    const remoteDb = (await res.json()) as DatabaseSchema;
    if (remoteDb && typeof remoteDb === "object") {
      ensureSchemaDefaults(remoteDb);
      cachedDb = remoteDb;
      if (details.etag) lastKnownEtag = details.etag;
      try {
        await fs.promises.writeFile(DB_FILE, JSON.stringify(remoteDb, null, 2), "utf-8");
      } catch {}
      return cachedDb;
    }
  } catch (err: any) {
    if (err?.digest !== "HANGING_PROMISE_REJECTION") {
      console.warn("syncDbFromBlob non-fatal warning:", err);
    }
  }
  return cachedDb;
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
        // Always pull latest DB before mutating when S3 is active so concurrent writes never drop orders
        if (isS3DbConfigured()) {
          await syncDbFromBlob(true).catch(() => {});
        } else if (!cachedDb) {
          await syncDbFromBlob(true).catch(() => {});
        }
        const current = readDb();
        updater(current);

        cachedDb = current;

        try {
          const tmpFile = `${DB_FILE}.tmp.${Date.now()}.${Math.random().toString(36).substring(7)}`;
          await fs.promises.writeFile(tmpFile, JSON.stringify(current, null, 2), "utf-8");
          await fs.promises.rename(tmpFile, DB_FILE);
        } catch (diskErr) {
          if (!isS3DbConfigured()) throw diskErr;
          console.warn("Local disk mirror warning (non-fatal with S3):", diskErr);
        }

        // 1. PRIMARY: Persist permanently to AWS S3
        if (isS3DbConfigured()) {
          try {
            const etag = await writeDbToS3(current);
            if (etag) lastKnownS3Etag = etag;
          } catch (s3Err) {
            console.error("AWS S3 DB persist error:", s3Err);
            throw s3Err;
          }
        } else if (process.env.BLOB_READ_WRITE_TOKEN && Date.now() >= blobDisabledUntil) {
          // 2. FALLBACK: Persist to Vercel Blob if token is available & not blocked
          try {
            const blobResult = await putBlob(BLOB_DB_PATH, JSON.stringify(current, null, 2), {
              access: "public",
              addRandomSuffix: false,
              allowOverwrite: true,
              contentType: "application/json",
              cacheControlMaxAge: 0,
            });
            if (blobResult?.etag) {
              lastKnownEtag = blobResult.etag;
            }
          } catch (blobErr) {
            blobDisabledUntil = Date.now() + 10 * 60 * 1000;
            console.warn("Vercel Blob DB persist error:", blobErr);
          }
        }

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
export async function ensureMasterAdmin(): Promise<Customer> {
  const db = readDb();
  let admin = db.customers.find((c) => c.role === "admin" || c.email === "admin@maisonvendome.com");
  if (!admin) {
    const adminSeed = hashPassword("AdminVendome@2026");
    admin = {
      id: "cust_admin_master",
      fullName: "BRUIN Curator",
      email: "admin@maisonvendome.com",
      mobile: "9999999999",
      passwordHash: adminSeed.hash,
      passwordSalt: adminSeed.salt,
      role: "admin",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await writeDb((data) => {
      data.customers.push(admin!);
    });
  }
  return admin;
}

export async function findCustomerByEmail(email: string): Promise<Customer | null> {
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  return db.customers.find((c) => c.email.toLowerCase() === normalized) || null;
}

export async function findCustomerById(id: string): Promise<Customer | null> {
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  return db.customers.find((c) => c.id === id) || null;
}

export async function ensureGoogleCustomerFromSession(params: {
  id: string;
  email: string;
  fullName?: string;
}): Promise<Customer> {
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  const normalizedEmail = params.email.trim().toLowerCase();
  const existing =
    db.customers.find((c) => c.id === params.id) ||
    db.customers.find((c) => c.email.toLowerCase() === normalizedEmail);
  if (existing) return existing;

  const { hash, salt } = hashPassword(crypto.randomBytes(24).toString("hex"));
  const now = new Date().toISOString();
  const restored: Customer = {
    id: params.id,
    fullName: (params.fullName || normalizedEmail.split("@")[0] || "BRUIN Member").trim(),
    email: normalizedEmail,
    mobile: "",
    passwordHash: hash,
    passwordSalt: salt,
    role: "customer",
    status: "active",
    marketingOptIn: true,
    createdAt: now,
    updatedAt: now,
  };
  await writeDb((data) => {
    if (!data.customers.some((c) => c.id === restored.id || c.email.toLowerCase() === normalizedEmail)) {
      data.customers.push(restored);
    }
  });
  return restored;
}

export async function createCustomer(data: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  role?: "customer" | "admin";
  marketingOptIn?: boolean;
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
    marketingOptIn: data.marketingOptIn !== undefined ? Boolean(data.marketingOptIn) : true,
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
  await syncDbFromBlob().catch(() => {});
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
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  return db.orders.filter((o) => o.customerId === customerId);
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  return db.orders.find((o) => o.id === orderId) || null;
}

export async function getAllOrders(): Promise<Order[]> {
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  return db.orders;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note: string,
  updatedBy: string = "BRUIN Admin",
  paymentStatus?: PaymentStatus,
  logistics?: {
    courierPartner?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    adminNotes?: string;
    deliveryAddress?: Partial<Order["deliveryAddress"]>;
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
        if (logistics.trackingUrl !== undefined) {
          order.trackingUrl = logistics.trackingUrl.trim() || undefined;
        }
        if (logistics.adminNotes !== undefined) {
          order.adminNotes = logistics.adminNotes.trim() || undefined;
        }
        if (logistics.deliveryAddress) {
          order.deliveryAddress = {
            fullName: logistics.deliveryAddress.fullName?.trim() || order.deliveryAddress.fullName,
            mobile: logistics.deliveryAddress.mobile?.trim() || order.deliveryAddress.mobile,
            fullAddress:
              logistics.deliveryAddress.fullAddress?.trim() || order.deliveryAddress.fullAddress,
            district: logistics.deliveryAddress.district?.trim() || order.deliveryAddress.district,
            state: logistics.deliveryAddress.state?.trim() || order.deliveryAddress.state,
            pinCode: logistics.deliveryAddress.pinCode?.trim() || order.deliveryAddress.pinCode,
          };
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

export async function decrementStockOnOrder(
  items: Array<{ productId: string; quantity: number }>
): Promise<void> {
  if (!items || items.length === 0) return;
  const now = new Date().toISOString();

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    for (const item of items) {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const custom = (db.customProducts || []).find((p) => p.id === item.productId);
      const ov = db.productOverrides![item.productId];
      const knownStock =
        ov?.stockCount !== undefined
          ? ov.stockCount
          : custom?.stockCount !== undefined
            ? custom.stockCount
            : undefined;

      if (knownStock !== undefined) {
        const nextStock = Math.max(0, knownStock - qty);
        db.productOverrides![item.productId] = {
          ...(ov || { productId: item.productId, updatedAt: now }),
          stockCount: nextStock,
          inStock: nextStock > 0,
          availabilityStatus: nextStock <= 0 ? "out_of_stock" : ov?.availabilityStatus || "available",
          updatedAt: now,
        };
        if (custom) {
          custom.stockCount = nextStock;
          custom.inStock = nextStock > 0;
          custom.availabilityStatus =
            nextStock <= 0 ? "out_of_stock" : custom.availabilityStatus || "available";
          custom.updatedAt = now;
        }
      }
    }
  });
}

// ==========================================
// CATALOG PRICING, PRODUCTS & OVERRIDE ENGINE
// ==========================================
export interface EffectiveProduct extends Product {
  sku: string;
  basePrice: number;
  discountPercent: number;
  stockCount?: number;
  availabilityStatus: ProductAvailabilityStatus;
  published: boolean;
  archived: boolean;
  isFeatured?: boolean;
  isCustom?: boolean;
}

function resolveProductAvailability(
  baseInStock: boolean,
  ov?: ProductOverride,
  custom?: CustomProduct
): { inStock: boolean; stockCount?: number; availabilityStatus: ProductAvailabilityStatus } {
  const stockCount =
    ov?.stockCount !== undefined
      ? ov.stockCount
      : custom?.stockCount !== undefined
        ? custom.stockCount
        : undefined;

  const explicitStatus = ov?.availabilityStatus ?? custom?.availabilityStatus;
  const explicitInStock =
    ov?.inStock !== undefined
      ? ov.inStock
      : custom?.inStock !== undefined
        ? custom.inStock
        : baseInStock;

  let availabilityStatus: ProductAvailabilityStatus =
    explicitStatus || (explicitInStock ? "available" : "out_of_stock");

  let inStock = explicitInStock;
  if (availabilityStatus === "out_of_stock" || availabilityStatus === "sold") {
    inStock = false;
  } else if (availabilityStatus === "available" || availabilityStatus === "unsold") {
    inStock = stockCount !== undefined ? stockCount > 0 && explicitInStock !== false : true;
    if (stockCount !== undefined && stockCount <= 0) {
      availabilityStatus = "out_of_stock";
      inStock = false;
    }
  }

  return { inStock, stockCount, availabilityStatus };
}

function mergeProductRecord(
  prod: Product,
  ov: ProductOverride | undefined,
  customMeta?: CustomProduct
): EffectiveProduct | null {
  if (ov?.deleted) return null;

  const archived = ov?.archived ?? customMeta?.archived ?? false;
  const published = ov?.published ?? customMeta?.published ?? true;

  const basePrice =
    ov?.customPrice && ov.customPrice > 0
      ? ov.customPrice
      : customMeta?.basePrice && customMeta.basePrice > 0
        ? customMeta.basePrice
        : prod.price;

  const rawDiscount =
    ov?.discountPercent !== undefined
      ? ov.discountPercent
      : customMeta?.discountPercent !== undefined
        ? customMeta.discountPercent
        : 0;
  const discountPercent = Math.max(0, Math.min(90, Math.round(rawDiscount || 0)));

  const effectivePrice =
    discountPercent > 0 ? Number((basePrice * (1 - discountPercent / 100)).toFixed(4)) : basePrice;

  const comparePrice =
    ov?.originalPriceOverride && ov.originalPriceOverride > effectivePrice
      ? ov.originalPriceOverride
      : discountPercent > 0
        ? basePrice
        : ov?.customPrice && ov.customPrice < prod.price
          ? prod.price
          : prod.originalPrice && prod.originalPrice > effectivePrice
            ? prod.originalPrice
            : undefined;

  const mergedGallery =
    ov?.galleryImages && ov.galleryImages.length > 0
      ? ov.galleryImages
      : prod.galleryImages && prod.galleryImages.length > 0
        ? prod.galleryImages
        : [prod.primaryImage];
  const primaryImage = ov?.primaryImage || mergedGallery[0] || prod.primaryImage;
  const secondaryImage = ov?.secondaryImage || mergedGallery[1] || primaryImage;

  const { inStock, stockCount, availabilityStatus } = resolveProductAvailability(
    prod.inStock,
    ov,
    customMeta
  );

  const defaultSku =
    customMeta?.sku ||
    ov?.sku ||
    `MV-${(ov?.category || prod.category).slice(0, 3).toUpperCase()}-${prod.id.replace(/[^a-zA-Z0-9]/g, "").slice(-4).toUpperCase()}`;

  return {
    ...prod,
    name: ov?.name || prod.name,
    frenchTitle: ov?.frenchTitle !== undefined ? ov.frenchTitle : prod.frenchTitle,
    collection: ov?.collection !== undefined ? ov.collection : prod.collection,
    shortDescription:
      ov?.shortDescription !== undefined ? ov.shortDescription : prod.shortDescription,
    description: ov?.description || prod.description,
    story: ov?.story !== undefined ? ov.story : prod.story,
    category: ov?.category || prod.category,
    gender: ov?.gender || prod.gender || "unisex",
    sku: ov?.sku || defaultSku,
    basePrice,
    price: effectivePrice,
    originalPrice: comparePrice,
    discountPercent,
    primaryImage,
    secondaryImage,
    galleryImages: mergedGallery,
    metal: ov?.metal || prod.metal,
    weight: ov?.weight !== undefined ? ov.weight : prod.weight,
    gemstone: ov?.gemstone !== undefined ? ov.gemstone : prod.gemstone,
    caratWeight: ov?.caratWeight !== undefined ? ov.caratWeight : prod.caratWeight,
    clarity: ov?.clarity !== undefined ? ov.clarity : prod.clarity,
    colorGrade: ov?.colorGrade !== undefined ? ov.colorGrade : prod.colorGrade,
    cut: ov?.cut !== undefined ? ov.cut : prod.cut,
    dimensions: ov?.dimensions !== undefined ? ov.dimensions : prod.dimensions,
    certificate: ov?.certificate !== undefined ? ov.certificate : prod.certificate,
    inStock,
    stockCount,
    availabilityStatus,
    published,
    archived,
    isNew: ov?.isNew !== undefined ? ov.isNew : prod.isNew,
    isFeatured:
      ov?.isFeatured !== undefined ? ov.isFeatured : Boolean(prod.isHauteJoaillerie),
    isCustom: Boolean(customMeta),
  };
}

export function getEffectiveCatalogProducts(options?: {
  includeUnpublished?: boolean;
  includeArchived?: boolean;
}): EffectiveProduct[] {
  const includeUnpublished = options?.includeUnpublished ?? false;
  const includeArchived = options?.includeArchived ?? false;
  const db = readDb();
  const overrides = db.productOverrides || {};
  const customProducts = db.customProducts || [];

  const combined: EffectiveProduct[] = [];

  for (const prod of customProducts) {
    const merged = mergeProductRecord(prod, overrides[prod.id], prod);
    if (!merged) continue;
    if (!includeUnpublished && !merged.published) continue;
    if (!includeArchived && merged.archived) continue;
    combined.push(merged);
  }

  return combined;
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `creation-${Date.now()}`;
}

export async function createCatalogProduct(data: {
  name: string;
  frenchTitle?: string;
  collection?: string;
  shortDescription?: string;
  description: string;
  story?: string;
  category: Product["category"];
  gender?: Product["gender"];
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  sku?: string;
  stockCount?: number;
  availabilityStatus?: ProductAvailabilityStatus;
  published?: boolean;
  images?: string[];
  metal?: string;
  weight?: string;
  gemstone?: string;
  caratWeight?: string;
  clarity?: string;
  colorGrade?: string;
  cut?: string;
  dimensions?: string;
  certificate?: string;
  isFeatured?: boolean;
  isNew?: boolean;
}): Promise<EffectiveProduct> {
  const now = new Date().toISOString();
  const id = `mv-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const images = (data.images || []).map((u) => u.trim()).filter(Boolean);
  const safeImages = images.length > 0 ? images : ["/images/products/ring-001-front.jpg"];
  const basePrice = Math.max(0.1, Number((Number(data.price) || 10).toFixed(4)));
  const discountPercent = Math.max(0, Math.min(90, Math.round(Number(data.discountPercent) || 0)));
  const availabilityStatus: ProductAvailabilityStatus =
    data.availabilityStatus ||
    (data.stockCount !== undefined && data.stockCount <= 0 ? "out_of_stock" : "available");
  const inStock = availabilityStatus === "available" || availabilityStatus === "unsold";

  let slugCandidate = slugifyTitle(data.name);

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const existingSlugs = new Set([
      ...PRODUCTS.map((p) => p.slug),
      ...(db.customProducts || []).map((p) => p.slug),
    ]);
    if (existingSlugs.has(slugCandidate)) {
      slugCandidate = `${slugCandidate}-${Date.now().toString(36).slice(-4)}`;
    }

    const custom: CustomProduct = {
      id,
      slug: slugCandidate,
      name: data.name.trim(),
      frenchTitle: data.frenchTitle?.trim() || "BRUIN Exclusive",
      collection: data.collection?.trim() || "BRUIN Collection",
      category: data.category,
      gender: data.gender || "unisex",
      price: basePrice,
      basePrice,
      originalPrice:
        data.originalPrice && Number(data.originalPrice) > basePrice
          ? Number(Number(data.originalPrice).toFixed(4))
          : undefined,
      discountPercent,
      rating: 5,
      reviewsCount: 0,
      shortDescription:
        data.shortDescription?.trim() ||
        data.description.trim().slice(0, 140),
      description: data.description.trim(),
      story:
        data.story?.trim() ||
        "Crafted in anti-tarnish finish for everyday durability and effortless styling.",
      primaryImage: safeImages[0],
      secondaryImage: safeImages[1] || safeImages[0],
      galleryImages: safeImages,
      metal: data.metal?.trim() || "316L Stainless Steel",
      weight: data.weight?.trim() || "Balanced Everyday Weight",
      gemstone: data.gemstone?.trim() || "Faceted Cubic Zirconia",
      caratWeight: data.caratWeight?.trim() || "Statement Spec",
      clarity: data.clarity?.trim() || "Mirror-Polished Finish",
      colorGrade: data.colorGrade?.trim() || "Chrome / Anti-Tarnish",
      cut: data.cut?.trim() || "Precision Molded",
      dimensions: data.dimensions?.trim() || "Standard Fit",
      certificate: data.certificate?.trim() || "BRUIN Quality & Tarnish-Resistant Promise",
      inStock,
      stockCount:
        data.stockCount !== undefined && !Number.isNaN(Number(data.stockCount))
          ? Math.max(0, Math.floor(Number(data.stockCount)))
          : 5,
      availabilityStatus,
      published: data.published !== undefined ? Boolean(data.published) : true,
      archived: false,
      isNew: data.isNew !== undefined ? Boolean(data.isNew) : true,
      isHauteJoaillerie: Boolean(data.isFeatured),
      isFeatured: Boolean(data.isFeatured),
      isBestseller: Boolean(data.isFeatured || (data as any).isBestseller),
      sku:
        data.sku?.trim() ||
        `MV-${data.category.slice(0, 3).toUpperCase()}-${id.slice(-4).toUpperCase()}`,
      isCustom: true,
      createdAt: now,
      updatedAt: now,
    };

    db.customProducts!.unshift(custom);
  });

  const created = getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true }).find(
    (p) => p.id === id
  );
  return created!;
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

    if (next.availabilityStatus === "out_of_stock" || next.availabilityStatus === "sold") {
      next.inStock = false;
    } else if (next.availabilityStatus === "available" || next.availabilityStatus === "unsold") {
      next.inStock = next.stockCount !== undefined ? next.stockCount > 0 : true;
    } else if (patch.stockCount !== undefined && patch.stockCount <= 0) {
      next.inStock = false;
      next.availabilityStatus = "out_of_stock";
    } else if (patch.inStock === true && next.availabilityStatus === "out_of_stock") {
      next.availabilityStatus = "available";
    } else if (patch.inStock === false && next.availabilityStatus === "available") {
      next.availabilityStatus = "out_of_stock";
    }

    db.productOverrides![productId] = next;

    // Mirror essential metadata back onto customProducts entry when applicable
    const customTarget = (db.customProducts || []).find((p) => p.id === productId);
    if (customTarget) {
      if (patch.name !== undefined) customTarget.name = patch.name;
      if (patch.frenchTitle !== undefined) customTarget.frenchTitle = patch.frenchTitle;
      if (patch.collection !== undefined) customTarget.collection = patch.collection;
      if (patch.shortDescription !== undefined) customTarget.shortDescription = patch.shortDescription;
      if (patch.description !== undefined) customTarget.description = patch.description;
      if (patch.story !== undefined) customTarget.story = patch.story;
      if (patch.category !== undefined) customTarget.category = patch.category;
      if (patch.gender !== undefined) customTarget.gender = patch.gender;
      if (patch.sku !== undefined) customTarget.sku = patch.sku;
      if (patch.customPrice !== undefined) {
        customTarget.price = patch.customPrice;
        customTarget.basePrice = patch.customPrice;
      }
      if (patch.originalPriceOverride !== undefined) {
        customTarget.originalPrice = patch.originalPriceOverride || undefined;
      }
      if (patch.discountPercent !== undefined) customTarget.discountPercent = patch.discountPercent;
      if (patch.galleryImages && patch.galleryImages.length > 0) {
        customTarget.galleryImages = patch.galleryImages;
        customTarget.primaryImage = patch.galleryImages[0];
        customTarget.secondaryImage = patch.galleryImages[1] || patch.galleryImages[0];
      }
      if (patch.primaryImage !== undefined) customTarget.primaryImage = patch.primaryImage;
      if (patch.secondaryImage !== undefined) customTarget.secondaryImage = patch.secondaryImage;
      if (patch.metal !== undefined) customTarget.metal = patch.metal;
      if (patch.weight !== undefined) customTarget.weight = patch.weight;
      if (patch.gemstone !== undefined) customTarget.gemstone = patch.gemstone;
      if (patch.caratWeight !== undefined) customTarget.caratWeight = patch.caratWeight;
      if (patch.clarity !== undefined) customTarget.clarity = patch.clarity;
      if (patch.colorGrade !== undefined) customTarget.colorGrade = patch.colorGrade;
      if (patch.cut !== undefined) customTarget.cut = patch.cut;
      if (patch.dimensions !== undefined) customTarget.dimensions = patch.dimensions;
      if (patch.certificate !== undefined) customTarget.certificate = patch.certificate;
      if (next.inStock !== undefined) customTarget.inStock = next.inStock;
      if (next.stockCount !== undefined) customTarget.stockCount = next.stockCount;
      if (next.availabilityStatus !== undefined)
        customTarget.availabilityStatus = next.availabilityStatus;
      if (patch.published !== undefined) customTarget.published = patch.published;
      if (patch.archived !== undefined) customTarget.archived = patch.archived;
      if (patch.isNew !== undefined) customTarget.isNew = patch.isNew;
      if (patch.isFeatured !== undefined) {
        customTarget.isFeatured = patch.isFeatured;
        customTarget.isHauteJoaillerie = patch.isFeatured;
      }
      customTarget.updatedAt = now;
    }

    saved = next;
  });

  return saved!;
}

export async function deleteOrArchiveCatalogProduct(
  productId: string,
  mode: "archive" | "restore" | "delete"
): Promise<{ success: boolean; mode: string }> {
  let found = false;
  const now = new Date().toISOString();

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const isStatic = PRODUCTS.some((p) => p.id === productId);
    const customIdx = (db.customProducts || []).findIndex((p) => p.id === productId);
    if (!isStatic && customIdx === -1) return;
    found = true;

    if (mode === "delete") {
      if (customIdx !== -1) {
        db.customProducts!.splice(customIdx, 1);
      }
      db.productOverrides![productId] = {
        ...(db.productOverrides![productId] || { productId, updatedAt: now }),
        deleted: true,
        published: false,
        archived: true,
        updatedAt: now,
      };
      return;
    }

    const archived = mode === "archive";
    const published = mode === "restore";
    db.productOverrides![productId] = {
      ...(db.productOverrides![productId] || { productId, updatedAt: now }),
      archived,
      published,
      deleted: false,
      updatedAt: now,
    };
    if (customIdx !== -1) {
      db.customProducts![customIdx].archived = archived;
      db.customProducts![customIdx].published = published;
      db.customProducts![customIdx].updatedAt = now;
    }
  });

  return { success: found, mode };
}

// ==========================================
// CATEGORIES REPOSITORY
// ==========================================
export function getEffectiveCategories(options?: { includeUnpublished?: boolean }): CategoryRecord[] {
  const includeUnpublished = options?.includeUnpublished ?? false;
  const db = readDb();
  ensureSchemaDefaults(db);
  const products = getEffectiveCatalogProducts({ includeUnpublished: false, includeArchived: false });
  const counts = new Map<string, number>();
  for (const prod of products) {
    counts.set(prod.category, (counts.get(prod.category) || 0) + 1);
  }

  return (db.categories || [])
    .filter((cat) => includeUnpublished || cat.published !== false)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
    .map((cat) => ({
      ...cat,
      itemCount: counts.get(cat.slug) ?? cat.itemCount ?? 0,
    }));
}

export async function createCategoryRecord(data: {
  name: string;
  slug?: string;
  frenchName?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  published?: boolean;
}): Promise<CategoryRecord> {
  const now = new Date().toISOString();
  const slug = slugifyTitle(data.slug || data.name);
  const record: CategoryRecord = {
    id: `cat-${slug}-${Math.random().toString(36).slice(2, 5)}`,
    slug,
    name: data.name.trim(),
    frenchName: data.frenchName?.trim() || data.name.trim(),
    subtitle: data.subtitle?.trim() || "Curated BRUIN Collection",
    description:
      data.description?.trim() ||
      `Explore signature ${data.name.trim()} crafted in anti-tarnish finishes by BRUIN India.`,
    image: data.image?.trim() || "/images/collections/cat-rings.jpg",
    itemCount: 0,
    published: data.published !== undefined ? Boolean(data.published) : true,
    sortOrder: 99,
    isCustom: true,
    createdAt: now,
    updatedAt: now,
  };

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    if (db.categories!.some((c) => c.slug === record.slug)) {
      record.slug = `${record.slug}-${Date.now().toString(36).slice(-3)}`;
    }
    record.sortOrder = db.categories!.length;
    db.categories!.push(record);
  });

  return record;
}

export async function updateCategoryRecord(
  idOrSlug: string,
  updates: Partial<Omit<CategoryRecord, "id" | "createdAt">>
): Promise<CategoryRecord | null> {
  let updated: CategoryRecord | null = null;
  const now = new Date().toISOString();

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const target = db.categories!.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
    if (target) {
      Object.assign(target, updates, { updatedAt: now });
      updated = target;
    }
  });

  return updated;
}

export async function deleteCategoryRecord(idOrSlug: string): Promise<boolean> {
  let deleted = false;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    const before = db.categories!.length;
    db.categories = db.categories!.filter((c) => c.id !== idOrSlug && c.slug !== idOrSlug);
    deleted = db.categories.length < before;
  });
  return deleted;
}

// ==========================================
// DISCOUNT & PROMO CODE REPOSITORY
// ==========================================
export async function getAllDiscounts(): Promise<DiscountCoupon[]> {
  await syncDbFromBlob().catch(() => {});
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
  productIds?: string[];
  usageLimit?: number | null;
  startsAt?: string | null;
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
    productIds: Array.isArray(data.productIds)
      ? data.productIds.map((p) => p.trim()).filter(Boolean)
      : undefined,
    usageLimit:
      data.usageLimit && Number(data.usageLimit) > 0 ? Math.floor(Number(data.usageLimit)) : null,
    usedCount: 0,
    startsAt: data.startsAt || null,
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

function parseBoundaryTimestamp(dateStr: string, isEndOfDay: boolean): number {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return new Date(`${dateStr.trim()}T${isEndOfDay ? "23:59:59.999" : "00:00:00.000"}Z`).getTime();
  }
  return new Date(dateStr).getTime();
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

  if (coupon.startsAt) {
    const startTime = parseBoundaryTimestamp(coupon.startsAt, false);
    if (!Number.isNaN(startTime) && Date.now() < startTime) {
      return {
        valid: false,
        message: `This privilege code activates on ${coupon.startsAt.slice(0, 10)}.`,
        discountAmount: 0,
      };
    }
  }

  if (coupon.expiresAt) {
    const expTime = parseBoundaryTimestamp(coupon.expiresAt, true);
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

  const allCatalog = getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true });
  let eligibleSubtotal = Math.max(0, params.subtotal);
  const specificProducts = (coupon.productIds || []).filter(Boolean);

  if (specificProducts.length > 0 && params.items && params.items.length > 0) {
    const allowedSet = new Set(specificProducts);
    eligibleSubtotal = params.items.reduce((sum, item) => {
      const matched = allCatalog.find((p) => p.id === item.productId || p.slug === item.slug);
      const isEligible =
        (item.productId && allowedSet.has(item.productId)) ||
        (item.slug && allowedSet.has(item.slug)) ||
        (matched && (allowedSet.has(matched.id) || allowedSet.has(matched.slug)));
      return isEligible ? sum + Math.max(0, item.subtotal) : sum;
    }, 0);

    if (eligibleSubtotal <= 0) {
      return {
        valid: false,
        message: `Code ${coupon.code} applies only to selected eligible creations in your collection.`,
        discountAmount: 0,
      };
    }
  } else if (coupon.appliesTo !== "all" && params.items && params.items.length > 0) {
    eligibleSubtotal = params.items.reduce((sum, item) => {
      const cat =
        item.category ||
        allCatalog.find((p) => p.id === item.productId || p.slug === item.slug)?.category;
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

  const INR_PER_USD = 86.5;
  const eligibleINR = Math.round(eligibleSubtotal * INR_PER_USD);
  const minOrderINR = coupon.minOrderValue > 0 ? Math.round(coupon.minOrderValue * INR_PER_USD) : 0;

  if (coupon.minOrderValue > 0 && eligibleINR < minOrderINR) {
    return {
      valid: false,
      message: `Minimum eligible order value of ₹${minOrderINR.toLocaleString("en-IN")} required for ${coupon.code}.`,
      discountAmount: 0,
    };
  }

  let discountINR =
    coupon.type === "percentage"
      ? Math.round((eligibleINR * coupon.value) / 100)
      : Math.round(coupon.value * INR_PER_USD);

  if (coupon.type === "percentage" && eligibleINR > 0 && coupon.value > 0 && discountINR === 0) {
    discountINR = 1;
  }

  if (coupon.type === "percentage" && coupon.maxDiscountCap && coupon.maxDiscountCap > 0) {
    discountINR = Math.min(discountINR, Math.round(coupon.maxDiscountCap * INR_PER_USD));
  }

  discountINR = Math.max(0, Math.min(eligibleINR, discountINR));
  const discountAmount = Number((discountINR / INR_PER_USD).toFixed(4));

  return {
    valid: true,
    message: `${coupon.title} (${coupon.type === "percentage" ? `${coupon.value}%` : `₹${Math.round(coupon.value * INR_PER_USD).toLocaleString("en-IN")}`} off — Save ₹${discountINR.toLocaleString("en-IN")}) applied.`,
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
  await syncDbFromBlob().catch(() => {});
  const db = readDb();
  return db.customers;
}

export async function getAllAddresses(): Promise<CustomerAddress[]> {
  const db = readDb();
  return db.addresses;
}

export async function updateCustomerAdminFields(
  customerId: string,
  updates: Partial<Pick<Customer, "status" | "role" | "lastLoginAt" | "marketingOptIn" | "notes">>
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

export interface SpreadsheetImportReport {
  totalRows: number;
  created: number;
  updated: number;
  skippedDuplicates: number;
  failed: Array<{ row: number; identifier: string; reason: string }>;
}

export async function importCustomersFromRows(
  rows: Array<Record<string, string>>,
  updateExisting: boolean = false
): Promise<SpreadsheetImportReport> {
  const report: SpreadsheetImportReport = {
    totalRows: rows.length,
    created: 0,
    updated: 0,
    skippedDuplicates: 0,
    failed: [],
  };
  const now = new Date().toISOString();
  const seenEmails = new Set<string>();

  await writeDb((db) => {
    ensureSchemaDefaults(db);

    rows.forEach((raw, idx) => {
      const rowNum = idx + 2;
      const getField = (...keys: string[]) => {
        for (const k of keys) {
          const matchedKey = Object.keys(raw).find(
            (rk) => rk.toLowerCase().replace(/[^a-z0-9]/g, "") === k.toLowerCase().replace(/[^a-z0-9]/g, "")
          );
          if (matchedKey && raw[matchedKey]?.trim()) return raw[matchedKey].trim();
        }
        return "";
      };

      const fullName = getField("fullName", "name", "customerName");
      const email = getField("email", "emailAddress").toLowerCase();
      const mobile = getField("mobile", "phone", "mobileNumber").replace(/\D/g, "").slice(-10);
      const optInRaw = getField("marketingOptIn", "optIn").toLowerCase();
      const marketingOptIn = optInRaw === "false" || optInRaw === "no" || optInRaw === "0" ? false : true;
      const statusRaw = getField("status").toLowerCase();
      const status: "active" | "suspended" = statusRaw === "suspended" ? "suspended" : "active";

      if (!fullName || fullName.length < 2) {
        report.failed.push({ row: rowNum, identifier: email || mobile || `Row ${rowNum}`, reason: "Missing valid full name" });
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        report.failed.push({ row: rowNum, identifier: fullName, reason: "Invalid or missing email address" });
        return;
      }
      if (!/^[6-9]\d{9}$/.test(mobile)) {
        report.failed.push({ row: rowNum, identifier: email, reason: "Mobile must be a valid 10-digit Indian mobile number" });
        return;
      }
      if (seenEmails.has(email)) {
        report.skippedDuplicates += 1;
        return;
      }
      seenEmails.add(email);

      const existing = db.customers.find((c) => c.email.toLowerCase() === email);
      if (existing) {
        if (updateExisting) {
          existing.fullName = fullName;
          existing.mobile = mobile;
          existing.marketingOptIn = marketingOptIn;
          if (existing.role !== "admin") existing.status = status;
          existing.updatedAt = now;
          report.updated += 1;
        } else {
          report.skippedDuplicates += 1;
        }
        return;
      }

      const { hash, salt } = hashPassword(crypto.randomBytes(12).toString("hex"));
      const custId = `cust_imp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      db.customers.push({
        id: custId,
        fullName,
        email,
        mobile,
        passwordHash: hash,
        passwordSalt: salt,
        role: "customer",
        status,
        marketingOptIn,
        createdAt: now,
        updatedAt: now,
      });

      const fullAddress = getField("address", "fullAddress");
      const district = getField("district", "city");
      const state = getField("state");
      const pinCode = getField("pinCode", "pincode", "zip").replace(/\D/g, "");
      if (fullAddress && district && state && /^\d{6}$/.test(pinCode)) {
        db.addresses.push({
          id: `addr_imp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          customerId: custId,
          fullName,
          mobile,
          fullAddress,
          district,
          state,
          pinCode,
          isDefault: true,
          createdAt: now,
          updatedAt: now,
        });
      }

      report.created += 1;
    });
  });

  return report;
}

export async function importCatalogProductsFromRows(
  rows: Array<Record<string, string>>
): Promise<SpreadsheetImportReport> {
  const report: SpreadsheetImportReport = {
    totalRows: rows.length,
    created: 0,
    updated: 0,
    skippedDuplicates: 0,
    failed: [],
  };
  const now = new Date().toISOString();
  const validCategories = new Set(getEffectiveCategories({ includeUnpublished: true }).map((c) => c.slug));
  const existingCatalog = getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true });
  const seenSkus = new Set<string>();

  await writeDb((db) => {
    ensureSchemaDefaults(db);

    rows.forEach((raw, idx) => {
      const rowNum = idx + 2;
      const getField = (...keys: string[]) => {
        for (const k of keys) {
          const matchedKey = Object.keys(raw).find(
            (rk) => rk.toLowerCase().replace(/[^a-z0-9]/g, "") === k.toLowerCase().replace(/[^a-z0-9]/g, "")
          );
          if (matchedKey && raw[matchedKey]?.trim()) return raw[matchedKey].trim();
        }
        return "";
      };

      const name = getField("name", "productName", "title");
      const sku = getField("sku").toUpperCase();
      const categoryRaw = getField("category", "categorySlug").toLowerCase();
      const priceNum = Number(getField("price", "priceUsd", "sellingPrice").replace(/[^0-9.-]/g, ""));
      const originalPriceNum = Number(getField("originalPrice", "originalPriceUsd", "mrp").replace(/[^0-9.-]/g, ""));
      const discountNum = Number(getField("discountPercent", "discount").replace(/[^0-9.]/g, "")) || 0;
      const stockNumRaw = getField("stockCount", "stock", "quantity");
      const stockNum = stockNumRaw !== "" ? Math.max(0, Math.floor(Number(stockNumRaw))) : 5;
      const description = getField("description") || `${name} crafted by BRUIN India.`;
      const metal = getField("metal") || "316L Stainless Steel";
      const gemstone = getField("gemstone") || "Faceted Cubic Zirconia";
      const publishedRaw = getField("published", "status").toLowerCase();
      const published = publishedRaw === "false" || publishedRaw === "draft" || publishedRaw === "unpublished" ? false : true;
      const imageUrl = getField("image", "imageUrl") || "/images/products/solitaire-ring.jpg";

      if (!name || name.length < 2) {
        report.failed.push({ row: rowNum, identifier: sku || `Row ${rowNum}`, reason: "Missing product name" });
        return;
      }
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        report.failed.push({ row: rowNum, identifier: name, reason: "Price must be greater than 0" });
        return;
      }
      const category = (validCategories.has(categoryRaw) ? categoryRaw : "rings") as Product["category"];
      if (sku && seenSkus.has(sku)) {
        report.skippedDuplicates += 1;
        return;
      }
      if (sku) seenSkus.add(sku);

      const matchByIdOrSku = existingCatalog.find(
        (p) => (sku && p.sku.toUpperCase() === sku) || p.name.toLowerCase() === name.toLowerCase()
      );

      if (matchByIdOrSku) {
        const availabilityStatus: ProductAvailabilityStatus = stockNum > 0 ? "available" : "out_of_stock";
        db.productOverrides![matchByIdOrSku.id] = {
          ...(db.productOverrides![matchByIdOrSku.id] || { productId: matchByIdOrSku.id, updatedAt: now }),
          name,
          category,
          customPrice: Number(priceNum.toFixed(4)),
          originalPriceOverride: originalPriceNum > priceNum ? Number(originalPriceNum.toFixed(4)) : undefined,
          discountPercent: Math.max(0, Math.min(90, Math.round(discountNum))),
          stockCount: stockNum,
          inStock: stockNum > 0,
          availabilityStatus,
          published,
          updatedAt: now,
        };
        report.updated += 1;
        return;
      }

      const id = `mv-imp-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
      const baseSlug = slugifyTitle(name);
      const custom: CustomProduct = {
        id,
        slug: `${baseSlug}-${id.slice(-4)}`,
        name,
        frenchTitle: "BRUIN Collection",
        collection: "BRUIN Signature",
        category,
        gender: "unisex",
        price: Number(priceNum.toFixed(4)),
        basePrice: Number(priceNum.toFixed(4)),
        originalPrice: originalPriceNum > priceNum ? Number(originalPriceNum.toFixed(4)) : undefined,
        discountPercent: Math.max(0, Math.min(90, Math.round(discountNum))),
        rating: 5,
        reviewsCount: 0,
        shortDescription: description.slice(0, 140),
        description,
        story:
          "Crafted in anti-tarnish finish for everyday durability and effortless styling.",
        primaryImage: imageUrl,
        secondaryImage: imageUrl,
        galleryImages: [imageUrl],
        metal,
        weight: "Balanced Everyday Weight",
        gemstone,
        caratWeight: "Statement Spec",
        clarity: "Mirror-Polished Finish",
        colorGrade: "Chrome / Anti-Tarnish",
        cut: "Precision Molded",
        dimensions: "Standard Fit",
        certificate: "BRUIN Quality & Tarnish-Resistant Promise",
        inStock: stockNum > 0,
        stockCount: stockNum,
        availabilityStatus: stockNum > 0 ? "available" : "out_of_stock",
        published,
        archived: false,
        sku: sku || `MV-${category.slice(0, 3).toUpperCase()}-${id.slice(-4).toUpperCase()}`,
        isCustom: true,
        isNew: true,
        createdAt: now,
        updatedAt: now,
      };
      db.customProducts!.unshift(custom);
      report.created += 1;
    });
  });

  return report;
}

// ==========================================
// COMMUNICATION, AUDIT LOG & STORE SETTINGS
// ==========================================
export function getCommunicationLogs(): CommunicationLog[] {
  const db = readDb();
  ensureSchemaDefaults(db);
  return db.communicationLogs || [];
}

export async function createCommunicationLog(entry: Omit<CommunicationLog, "id" | "createdAt">): Promise<CommunicationLog> {
  const created: CommunicationLog = {
    ...entry,
    id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.communicationLogs!.unshift(created);
    if (db.communicationLogs!.length > 200) {
      db.communicationLogs = db.communicationLogs!.slice(0, 200);
    }
  });

  return created;
}

export function getAuditLogs(): AuditLogEntry[] {
  const db = readDb();
  ensureSchemaDefaults(db);
  return db.auditLogs || [];
}

export async function recordAuditLog(entry: Omit<AuditLogEntry, "id" | "createdAt">): Promise<AuditLogEntry> {
  const created: AuditLogEntry = {
    ...entry,
    id: `audit_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.auditLogs!.unshift(created);
    if (db.auditLogs!.length > 400) {
      db.auditLogs = db.auditLogs!.slice(0, 400);
    }
  });

  return created;
}

export function getStoreSettings(): StoreSettings {
  const db = readDb();
  ensureSchemaDefaults(db);
  return db.settings!;
}

export async function updateStoreSettings(
  patch: Partial<Omit<StoreSettings, "updatedAt">>
): Promise<StoreSettings> {
  let saved: StoreSettings | null = null;
  await writeDb((db) => {
    ensureSchemaDefaults(db);
    db.settings = {
      ...db.settings!,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    saved = db.settings;
  });
  return saved!;
}

// ==========================================
// REVIEWS REPOSITORY
// ==========================================
export async function getAllReviews(): Promise<Review[]> {
  await syncDbFromBlob().catch(() => {});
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

