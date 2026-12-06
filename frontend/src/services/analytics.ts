const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api/v1";

export type AnalyticsEventType =
  | "page_view"
  | "window_open"
  | "project_view"
  | "product_click"
  | "contact_submit"
  | "resume_click"
  | "view_toggle";

function getDeviceType(): "desktop" | "tablet" | "mobile" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function getReferrerHost(): string {
  if (typeof document === "undefined" || !document.referrer) return "direct";
  try {
    return new URL(document.referrer).hostname || "direct";
  } catch {
    return "direct";
  }
}

/**
 * Fire-and-forget analytics event tracker for the public portfolio.
 * Respects Do Not Track and never blocks rendering or throws.
 */
export function trackEvent(eventType: AnalyticsEventType, target?: string): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;
  if (navigator.doNotTrack === "1") return;

  const payload = JSON.stringify({
    eventType,
    target: target ? target.slice(0, 120) : undefined,
    deviceType: getDeviceType(),
    referrerHost: getReferrerHost(),
  });

  try {
    void fetch(`${API_BASE_URL}/analytics/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore analytics errors
  }
}
