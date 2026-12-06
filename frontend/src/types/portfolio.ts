export interface ProjectItem {
  name: string;
  category: string;
  stack: string;
  color: string;
  copy: string;
  slug?: string;
  problem?: string;
  architecture?: string;
  techStack?: string[];
  thumbnailUrl?: string | null;
  githubUrl?: string | null;
  liveUrl?: string | null;
  isFeatured?: boolean;
}

export interface ProductItem {
  name: string;
  stack: string;
  copy: string;
  icon: string;
  thumbnailUrl?: string | null;
  slug?: string;
  techBadges?: string[];
  githubUrl?: string | null;
  liveUrl?: string | null;
  ctaLabel?: string;
}

export interface SiteSettings {
  openToWork: boolean;
  stickyNoteText: string;
  toastTitle: string;
  toastSubtitle: string;
  resumeUrl: string | null;
}

export interface PortfolioPayload {
  projects: ProjectItem[];
  products: ProductItem[];
  settings: SiteSettings;
}

export interface ContactSubmission {
  name: string;
  email: string;
  message: string;
  website?: string;
}
