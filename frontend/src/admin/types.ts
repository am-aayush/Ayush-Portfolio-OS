export type MessageStatus = "unread" | "read" | "replied" | "archived";

export interface AdminOverview {
  publishedProjects: number;
  draftProjects: number;
  totalProducts: number;
  unreadMessages: number;
  totalMessages: number;
}

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortSummary: string;
  problem: string;
  architecture: string;
  techStack: string[];
  color: "coral" | "cyan" | "violet" | "amber" | "rose" | "blue";
  thumbnailUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type AdminProjectInput = Omit<AdminProject, "id" | "createdAt" | "updatedAt">;

export interface AdminProduct {
  id: string;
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
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type AdminProductInput = Omit<AdminProduct, "id" | "createdAt" | "updatedAt">;

export interface AdminContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface AdminSiteSettings {
  id?: number;
  openToWork: boolean;
  stickyNoteText: string;
  toastTitle: string;
  toastSubtitle: string;
  resumeUrl: string | null;
}

export interface AdminAnalytics {
  totalViews: number;
  uniqueVisitors: number;
  dailySeries: {
    date: string;
    day: string;
    label: string;
    views: number;
    visitors: number;
  }[];
  devices: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
}
