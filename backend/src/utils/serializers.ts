import type { Product, Project } from "@prisma/client";

export function parseStringArray(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

export function serializeProject(project: Project) {
  return {
    ...project,
    techStack: parseStringArray(project.techStack),
  };
}

export function serializeProduct(product: Product) {
  return {
    ...product,
    techBadges: parseStringArray(product.techBadges),
  };
}
