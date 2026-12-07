import { API_BASE_URL } from "../config/env";
import type {
  AdminAnalytics,
  AdminContactMessage,
  AdminOverview,
  AdminProduct,
  AdminProductInput,
  AdminProject,
  AdminProjectInput,
  AdminSiteSettings,
  MessageStatus,
} from "../admin/types";

export class UnauthorizedError extends Error {
  constructor(message = "Session expired. Please sign in again.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string; details?: { path: string; message: string }[] };
    if (body.details && body.details.length > 0) {
      const first = body.details[0];
      return first?.path ? `${first.path}: ${first.message}` : (first?.message ?? "Validation error");
    }
    if (body.error) return body.error;
  } catch {
    // Ignore non-JSON error body
  }
  return `Request failed (${res.status})`;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "X-Requested-With": "AyushOS-Admin" },
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function request<T>(path: string, init: RequestInit = {}, retryOn401 = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (path.startsWith("/admin") || path.startsWith("/auth")) {
    headers.set("X-Requested-With", "AyushOS-Admin");
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retryOn401) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return request<T>(path, init, false);
    }
    throw new UnauthorizedError();
  }

  if (res.status === 401) {
    throw new UnauthorizedError();
  }

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export async function loginAdmin(email: string, password: string): Promise<{ email: string }> {
  return request<{ email: string }>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    false,
  );
}

export async function logoutAdmin(): Promise<void> {
  await request<{ ok: boolean }>("/auth/logout", { method: "POST" }, false);
}

export async function getAdminMe(): Promise<{ email: string }> {
  return request<{ email: string }>("/auth/me");
}

export async function getAdminOverview(): Promise<AdminOverview> {
  return request<AdminOverview>("/admin/overview");
}

export async function getAdminAnalytics(range: "7d" | "8d" | "30d" | "90d" = "8d"): Promise<AdminAnalytics> {
  return request<AdminAnalytics>(`/admin/analytics?range=${range}`);
}

export async function getAdminProjects(): Promise<AdminProject[]> {
  return request<AdminProject[]>("/admin/projects");
}

export async function createAdminProject(input: AdminProjectInput): Promise<AdminProject> {
  return request<AdminProject>("/admin/projects", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateAdminProject(id: string, input: AdminProjectInput): Promise<AdminProject> {
  return request<AdminProject>(`/admin/projects/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteAdminProject(id: string): Promise<void> {
  await request<void>(`/admin/projects/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function uploadAdminProjectImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("image", file);
  return request<{ url: string }>("/admin/uploads/project-image", {
    method: "POST",
    body: formData,
  });
}

export async function uploadAdminResume(file: File): Promise<{ url: string; settings: AdminSiteSettings }> {
  const formData = new FormData();
  formData.append("resume", file);
  return request<{ url: string; settings: AdminSiteSettings }>("/admin/uploads/resume", {
    method: "POST",
    body: formData,
  });
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  return request<AdminProduct[]>("/admin/products");
}

export async function createAdminProduct(input: AdminProductInput): Promise<AdminProduct> {
  return request<AdminProduct>("/admin/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateAdminProduct(id: string, input: AdminProductInput): Promise<AdminProduct> {
  return request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await request<void>(`/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getAdminMessages(status?: MessageStatus): Promise<AdminContactMessage[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return request<AdminContactMessage[]>(`/admin/messages${qs}`);
}

export async function updateAdminMessageStatus(id: string, status: MessageStatus): Promise<AdminContactMessage> {
  return request<AdminContactMessage>(`/admin/messages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminMessage(id: string): Promise<void> {
  await request<void>(`/admin/messages/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function getAdminSettings(): Promise<AdminSiteSettings> {
  return request<AdminSiteSettings>("/admin/settings");
}

export async function updateAdminSettings(input: AdminSiteSettings): Promise<AdminSiteSettings> {
  return request<AdminSiteSettings>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify({
      openToWork: input.openToWork,
      stickyNoteText: input.stickyNoteText,
      toastTitle: input.toastTitle,
      toastSubtitle: input.toastSubtitle,
      resumeUrl: input.resumeUrl || null,
    }),
  });
}
