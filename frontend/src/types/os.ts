export type AppId = "welcome" | "work" | "products" | "about" | "contact" | "terminal" | "ideas" | "bin";

export type WindowPhase = "opening" | "closing" | "minimizing" | "maximizing" | "restoring";

export interface WinState {
  id: AppId;
  x: number;
  y: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  phase?: WindowPhase;
  dockDx?: number;
}

export interface AppConfig {
  title: string;
  route: string;
  icon: string;
  tone: string;
  width: number;
  height: number;
}
