import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import {
  getAllCustomers,
  getAllAddresses,
  getAllOrders,
  getEffectiveCatalogProducts,
  importCustomersFromRows,
  importCatalogProductsFromRows,
  recordAuditLog,
} from "@/lib/db";
import { resolveDateBounds, isWithinResolvedRange } from "@/lib/dateRange";
import { generateCsv, parseSpreadsheetUpload } from "@/lib/spreadsheet";

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "customers";
    const format = searchParams.get("format") || "csv";
    const selectedIdsRaw = searchParams.get("ids") || "";
    const selectedIds = new Set(
      selectedIdsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    );

    if (format === "template") {
      if (type === "products") {
        const headers = [
          "Name",
          "SKU",
          "Category",
          "PriceUSD",
          "OriginalPriceUSD",
          "DiscountPercent",
          "StockCount",
          "Published",
          "Metal",
          "Gemstone",
          "Description",
          "ImageUrl",
        ];
        const sample = [
          {
            Name: "L'Aurore Diamond Drop Pendant",
            SKU: "MV-NEC-901",
            Category: "necklaces",
            PriceUSD: "14500",
            OriginalPriceUSD: "16000",
            DiscountPercent: "10",
            StockCount: "4",
            Published: "true",
            Metal: "Platinum 950",
            Gemstone: "D-Flawless Diamond",
            Description: "Pear-cut diamond suspended in Platinum 950 gallery.",
            ImageUrl: "/images/products/solitaire-ring-1.jpg",
          },
        ];
        const csv = generateCsv(headers, sample);
        return new NextResponse(csv, {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="template-products-import.csv"',
          },
        });
      }

      const headers = [
        "FullName",
        "Email",
        "Mobile",
        "MarketingOptIn",
        "Status",
        "FullAddress",
        "District",
        "State",
        "PINCode",
      ];
      const sample = [
        {
          FullName: "Meera Kapoor",
          Email: "meera.kapoor@example.com",
          Mobile: "9811223344",
          MarketingOptIn: "true",
          Status: "active",
          FullAddress: "14 Golf Links Road",
          District: "New Delhi",
          State: "Delhi",
          PINCode: "110003",
        },
      ];
      const csv = generateCsv(headers, sample);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="template-customers-import.csv"',
        },
      });
    }

    if (type === "customers") {
      const [customers, addresses, orders] = await Promise.all([
        getAllCustomers(),
        getAllAddresses(),
        getAllOrders(),
      ]);

      const filtered = customers.filter(
        (c) => c.role !== "admin" && (selectedIds.size === 0 || selectedIds.has(c.id))
      );

      const headers = [
        "CustomerID",
        "FullName",
        "Email",
        "Mobile",
        "Status",
        "MarketingOptIn",
        "OrderCount",
        "TotalSpentUSD",
        "RegisteredAt",
        "DefaultAddress",
        "District",
        "State",
        "PINCode",
      ];
      const rows = filtered.map((c) => {
        const custOrders = orders.filter((o) => o.customerId === c.id);
        const validSpend = custOrders
          .filter((o) => o.orderStatus !== "CANCELLED")
          .reduce((s, o) => s + o.total, 0);
        const addr =
          addresses.find((a) => a.customerId === c.id && a.isDefault) ||
          addresses.find((a) => a.customerId === c.id);
        return {
          CustomerID: c.id,
          FullName: c.fullName,
          Email: c.email,
          Mobile: c.mobile,
          Status: c.status,
          MarketingOptIn: c.marketingOptIn !== false ? "true" : "false",
          OrderCount: custOrders.length,
          TotalSpentUSD: validSpend,
          RegisteredAt: c.createdAt.slice(0, 10),
          DefaultAddress: addr?.fullAddress || "",
          District: addr?.district || "",
          State: addr?.state || "",
          PINCode: addr?.pinCode || "",
        };
      });

      const csv = generateCsv(headers, rows);
      await recordAuditLog({
        action: "EXPORT_CUSTOMERS",
        entityType: "import_export",
        summary: `Exported ${rows.length} customer record(s) to CSV`,
        actor: admin.fullName || admin.email,
      }).catch(console.error);

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="customers-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    if (type === "orders") {
      const bounds = resolveDateBounds(
        searchParams.get("preset"),
        searchParams.get("from"),
        searchParams.get("to")
      );
      const status = searchParams.get("status") || "ALL";
      const allOrders = await getAllOrders();
      let filtered = allOrders;
      if (bounds.preset !== "all") {
        filtered = filtered.filter((o) => isWithinResolvedRange(o.createdAt, bounds));
      }
      if (status !== "ALL") {
        filtered = filtered.filter((o) => o.orderStatus === status);
      }

      const headers = [
        "OrderID",
        "Date",
        "CustomerName",
        "CustomerEmail",
        "CustomerMobile",
        "Items",
        "SubtotalUSD",
        "DiscountUSD",
        "PromoCode",
        "TotalUSD",
        "OrderStatus",
        "PaymentStatus",
        "CourierPartner",
        "TrackingNumber",
        "DeliveryAddress",
        "District",
        "State",
        "PINCode",
      ];
      const rows = filtered.map((o) => ({
        OrderID: o.id,
        Date: o.createdAt.slice(0, 10),
        CustomerName: o.customerName,
        CustomerEmail: o.customerEmail,
        CustomerMobile: o.customerMobile,
        Items: o.items.map((i) => `${i.name} (x${i.quantity})`).join(" | "),
        SubtotalUSD: o.subtotal,
        DiscountUSD: o.discount || 0,
        PromoCode: o.promoCode || "",
        TotalUSD: o.total,
        OrderStatus: o.orderStatus,
        PaymentStatus: o.paymentStatus,
        CourierPartner: o.courierPartner || "",
        TrackingNumber: o.trackingNumber || "",
        DeliveryAddress: o.deliveryAddress.fullAddress,
        District: o.deliveryAddress.district,
        State: o.deliveryAddress.state,
        PINCode: o.deliveryAddress.pinCode,
      }));

      const csv = generateCsv(headers, rows);
      await recordAuditLog({
        action: "EXPORT_ORDERS",
        entityType: "import_export",
        summary: `Exported ${rows.length} order(s) to CSV`,
        actor: admin.fullName || admin.email,
      }).catch(console.error);

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    if (type === "products") {
      const catalog = getEffectiveCatalogProducts({ includeUnpublished: true, includeArchived: true });
      const headers = [
        "ProductID",
        "SKU",
        "Name",
        "Category",
        "BasePriceUSD",
        "DiscountPercent",
        "SellingPriceUSD",
        "OriginalPriceUSD",
        "StockCount",
        "AvailabilityStatus",
        "Published",
        "Archived",
        "Metal",
        "Gemstone",
        "ImageUrl",
      ];
      const rows = catalog.map((p) => ({
        ProductID: p.id,
        SKU: p.sku,
        Name: p.name,
        Category: p.category,
        BasePriceUSD: p.basePrice,
        DiscountPercent: p.discountPercent,
        SellingPriceUSD: p.price,
        OriginalPriceUSD: p.originalPrice || "",
        StockCount: p.stockCount ?? "",
        AvailabilityStatus: p.availabilityStatus,
        Published: p.published ? "true" : "false",
        Archived: p.archived ? "true" : "false",
        Metal: p.metal,
        Gemstone: p.gemstone,
        ImageUrl: p.primaryImage,
      }));

      const csv = generateCsv(headers, rows);
      await recordAuditLog({
        action: "EXPORT_PRODUCTS",
        entityType: "import_export",
        summary: `Exported ${rows.length} catalog product(s) to CSV`,
        actor: admin.fullName || admin.email,
      }).catch(console.error);

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="products-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({ error: "Unsupported export type." }, { status: 400 });
  } catch (error) {
    console.error("Admin Export GET Error:", error);
    return NextResponse.json({ error: "Failed to generate export." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const type = String(formData.get("type") || "customers");
    const updateExisting = String(formData.get("updateExisting") || "false") === "true";

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please select a .csv or .xlsx file to import." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Import file exceeds 10 MB limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = parseSpreadsheetUpload(buffer, file.name);

    if (parsed.rows.length === 0) {
      return NextResponse.json(
        { error: "The uploaded file contains no data rows." },
        { status: 400 }
      );
    }

    if (type === "products") {
      const report = await importCatalogProductsFromRows(parsed.rows);
      await recordAuditLog({
        action: "IMPORT_PRODUCTS",
        entityType: "import_export",
        summary: `Imported ${parsed.fileType.toUpperCase()} products: ${report.created} created, ${report.updated} updated, ${report.failed.length} failed`,
        actor: admin.fullName || admin.email,
      }).catch(console.error);

      return NextResponse.json({
        success: true,
        fileType: parsed.fileType,
        type: "products",
        report,
      });
    }

    const report = await importCustomersFromRows(parsed.rows, updateExisting);
    await recordAuditLog({
      action: "IMPORT_CUSTOMERS",
      entityType: "import_export",
      summary: `Imported ${parsed.fileType.toUpperCase()} customers: ${report.created} created, ${report.updated} updated, ${report.skippedDuplicates} duplicates, ${report.failed.length} failed`,
      actor: admin.fullName || admin.email,
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      fileType: parsed.fileType,
      type: "customers",
      report,
    });
  } catch (error) {
    console.error("Admin Import POST Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to import spreadsheet." },
      { status: 400 }
    );
  }
}

