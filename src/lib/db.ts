import fs from "fs";
import path from "path";
import crypto from "crypto";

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
  statusTimeline: StatusTimelineEvent[];
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  customers: Customer[];
  addresses: CustomerAddress[];
  orders: Order[];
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
    };

    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

export function readDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    cachedDb = JSON.parse(raw);
    return cachedDb!;
  } catch (error) {
    console.error("Error reading database file, recreating...", error);
    ensureDbFile();
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    cachedDb = JSON.parse(raw);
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
  paymentStatus?: PaymentStatus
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

