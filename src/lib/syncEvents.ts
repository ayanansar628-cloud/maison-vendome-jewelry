/**
 * Universal Real-time Storefront & Admin Synchronization Engine
 * Instantly broadcasts updates across tabs, windows, and components without needing browser refresh.
 */

export type SyncEventType =
  | "CATALOG_UPDATED"
  | "REVIEWS_UPDATED"
  | "DISCOUNTS_UPDATED"
  | "ORDERS_UPDATED"
  | "ALL";

const CHANNEL_NAME = "maison_realtime_sync";

let globalBroadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    globalBroadcastChannel = new BroadcastChannel(CHANNEL_NAME);
  } catch {
    globalBroadcastChannel = null;
  }
}

/**
 * Call this whenever an admin adds, edits, or deletes a product, review, category, or discount.
 */
export function notifyRealtimeUpdate(type: SyncEventType = "CATALOG_UPDATED") {
  if (typeof window === "undefined") return;

  // 1. Same-window local custom event
  try {
    window.dispatchEvent(new CustomEvent("maison_sync_event", { detail: { type, time: Date.now() } }));
    window.dispatchEvent(new Event("maison_catalog_updated"));
    if (type === "REVIEWS_UPDATED" || type === "ALL") {
      window.dispatchEvent(new Event("maison_reviews_updated"));
    }
    if (type === "ORDERS_UPDATED" || type === "ALL") {
      window.dispatchEvent(new Event("maison_orders_updated"));
    }
  } catch {}

  // 2. Cross-tab BroadcastChannel (under 5ms delivery to all open tabs)
  try {
    if (globalBroadcastChannel) {
      globalBroadcastChannel.postMessage({ type, timestamp: Date.now() });
    }
  } catch {}

  // 3. Native StorageEvent trigger (for any browser tabs/windows that don't share worker)
  try {
    localStorage.setItem("maison_sync_timestamp", `${type}:${Date.now()}`);
  } catch {}
}

/**
 * Subscribe any component or context to real-time updates.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeToRealtimeUpdates(
  callback: (type: SyncEventType) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  // 1. Listen on BroadcastChannel
  let channel: BroadcastChannel | null = null;
  try {
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event?.data?.type) {
          callback(event.data.type);
        }
      };
    }
  } catch {}

  // 2. Listen on local events
  const handleLocal = (e: Event) => {
    const custom = e as CustomEvent;
    callback(custom?.detail?.type || "ALL");
  };
  const handleCatalog = () => callback("CATALOG_UPDATED");
  const handleReviews = () => callback("REVIEWS_UPDATED");
  const handleOrders = () => callback("ORDERS_UPDATED");

  window.addEventListener("maison_sync_event", handleLocal);
  window.addEventListener("maison_catalog_updated", handleCatalog);
  window.addEventListener("maison_reviews_updated", handleReviews);
  window.addEventListener("maison_orders_updated", handleOrders);

  // 3. Listen on storage event (triggered by other tabs)
  const handleStorage = (e: StorageEvent) => {
    if (e.key === "maison_sync_timestamp" || e.key === "maison_custom_products") {
      const val = e.newValue || "";
      const type = (val.split(":")[0] as SyncEventType) || "ALL";
      callback(type);
    }
  };
  window.addEventListener("storage", handleStorage);

  // 4. Auto-refresh on window focus / tab visibility
  const handleVisibility = () => {
    if (typeof document !== "undefined" && !document.hidden) {
      callback("ALL");
    }
  };
  window.addEventListener("focus", handleVisibility);
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibility);
  }

  // 5. Cleanup
  return () => {
    if (channel) {
      try {
        channel.close();
      } catch {}
    }
    window.removeEventListener("maison_sync_event", handleLocal);
    window.removeEventListener("maison_catalog_updated", handleCatalog);
    window.removeEventListener("maison_reviews_updated", handleReviews);
    window.removeEventListener("maison_orders_updated", handleOrders);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", handleVisibility);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", handleVisibility);
    }
  };
}
