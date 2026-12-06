import type { AppConfig, AppId } from "../types/os";

export const ACCENT = "#ff3d00";

export const apps: Record<AppId, AppConfig> = {
  welcome: { title: "Welcome", route: "ayushmaurya.dev/", icon: "AM", tone: "red", width: 650, height: 390 },
  work: { title: "Work", route: "ayushmaurya.dev/work/", icon: "folder", tone: "yellow", width: 900, height: 570 },
  products: { title: "Products", route: "ayushmaurya.dev/products/", icon: "box", tone: "red", width: 700, height: 520 },
  about: { title: "About Me", route: "ayushmaurya.dev/about/", icon: "user", tone: "blue", width: 720, height: 520 },
  contact: { title: "New Message", route: "ayushmaurya.dev/contact-us/", icon: "mail", tone: "blue", width: 650, height: 520 },
  terminal: { title: "Terminal", route: "ayushmaurya.dev/terminal/", icon: "terminal", tone: "dark", width: 680, height: 440 },
  ideas: { title: "ideas.txt — Notepad", route: "Desktop/ideas.txt", icon: "file", tone: "plain", width: 540, height: 390 },
  bin: { title: "Recycle Bin", route: "Desktop/Recycle Bin", icon: "trash", tone: "blue", width: 560, height: 390 },
};
