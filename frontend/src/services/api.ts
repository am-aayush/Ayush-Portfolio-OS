import type { ContactSubmission, PortfolioPayload, ProductItem, ProjectItem, SiteSettings } from "../types/portfolio";
import { trackEvent } from "./analytics";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "/api/v1";

interface ApiProjectDto {
  slug: string;
  title: string;
  category: string;
  shortSummary: string;
  problem: string;
  architecture: string;
  techStack: string[];
  color: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  isFeatured: boolean;
}

interface ApiProductDto {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  iconKey: string;
  thumbnailUrl: string | null;
  techBadges: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  ctaLabel: string;
}

interface ApiPortfolioResponse {
  projects: ApiProjectDto[];
  products: ApiProductDto[];
  settings: SiteSettings;
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function mapProject(dto: ApiProjectDto): ProjectItem {
  return {
    slug: dto.slug,
    name: dto.title,
    category: dto.category,
    stack: dto.techStack.slice(0, 2).join(" · "),
    color: dto.color,
    copy: dto.shortSummary,
    problem: dto.problem,
    architecture: dto.architecture,
    techStack: dto.techStack,
    thumbnailUrl: dto.thumbnailUrl,
    githubUrl: dto.githubUrl,
    liveUrl: dto.liveUrl,
    isFeatured: dto.isFeatured,
  };
}

function mapProduct(dto: ApiProductDto): ProductItem {
  return {
    slug: dto.slug,
    name: dto.name,
    stack: dto.techBadges.length > 0 ? dto.techBadges.join("  ·  ") : dto.tagline,
    copy: dto.description,
    icon: dto.iconKey,
    thumbnailUrl: dto.thumbnailUrl,
    techBadges: dto.techBadges,
    githubUrl: dto.githubUrl,
    liveUrl: dto.liveUrl,
    ctaLabel: dto.ctaLabel,
  };
}

export async function fetchPortfolio(signal?: AbortSignal): Promise<PortfolioPayload> {
  const res = await fetch(`${API_BASE_URL}/portfolio`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load portfolio (${res.status})`);
  }
  const data = (await res.json()) as ApiPortfolioResponse;
  return {
    projects: data.projects.map(mapProject),
    products: data.products.map(mapProduct),
    settings: data.settings,
  };
}

export async function submitContact(payload: ContactSubmission): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = "Unable to send message right now. Please try again.";
    try {
      const body = (await res.json()) as { error?: string; details?: { message: string }[] };
      if (body.details && body.details.length > 0) {
        message = body.details[0]?.message ?? message;
      } else if (body.error) {
        message = body.error;
      }
    } catch {
      // Keep fallback message
    }
    throw new Error(message);
  }

  trackEvent("contact_submit", "contact");
}
