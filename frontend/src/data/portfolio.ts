import type { ProductItem, ProjectItem, SiteSettings } from "../types/portfolio";

export const projects: ProjectItem[] = [
  { name: "Dynamic Ledge Port", category: "Desktop & Systems", stack: "C# · WinUI 3", color: "coral", copy: "A native Windows productivity surface built to stay fast, quiet, and out of the way.", isFeatured: true },
  { name: "SolveEase Workspace", category: "Web Apps", stack: "React · Docker", color: "cyan", copy: "A focused learning workspace that turns complex problem sets into clear next steps.", isFeatured: true },
  { name: "CASCADE Portal", category: "Web Apps", stack: "Next.js · Tailwind", color: "violet", copy: "The operating hub for a student coding community, events, teams, and resources.", isFeatured: true },
  { name: "Harvey Engine", category: "Desktop & Systems", stack: "C++ · OpenGL", color: "amber", copy: "A compact experimental rendering engine for learning real-time graphics systems." },
  { name: "Zero-Key Voice Ledger", category: "AI & Agents", stack: "TypeScript · AI", color: "rose", copy: "Voice-first expense capture that structures natural speech into reliable ledger entries." },
  { name: "Smart Study Docs", category: "AI & Agents", stack: "React · LLM", color: "blue", copy: "An AI reading companion that converts dense notes into recall-ready study material." },
];

export const products: ProductItem[] = [
  { name: "Dynamic Ledge for Windows", stack: "C#  ·  WinUI 3  ·  Windows App SDK", copy: "A native command ledge for launching workflows without leaving your current context.", icon: "DL" },
  { name: "SolveEase Workspace", stack: "React  ·  Docker  ·  TypeScript", copy: "A calm, collaborative workspace for solving, reviewing, and organizing technical work.", icon: "SE" },
  { name: "CASCADE Club Portal", stack: "Next.js  ·  Tailwind  ·  PostgreSQL", copy: "A modern digital home for the CASCADE Coding Club's people, events, and projects.", icon: "CA" },
];

export const defaultSiteSettings: SiteSettings = {
  openToWork: true,
  stickyNoteText: "Building fast web\n& desktop apps",
  toastTitle: "Taking new projects",
  toastSubtitle: "Web apps, desktop software and AI systems. I reply within 24 hours.",
  resumeUrl: null,
};
