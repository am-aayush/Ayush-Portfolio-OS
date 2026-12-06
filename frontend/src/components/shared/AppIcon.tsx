import { apps } from "../../data/apps";
import type { AppId } from "../../types/os";
import { Glyph } from "./Glyph";

export function AppIcon({ app, size = "normal" }: { app: AppId; size?: "small" | "normal" | "large" }) {
  const item = apps[app];
  return (
    <span className={`app-icon ${item.tone} ${size}`}>
      {item.icon === "AM" ? "AM" : <Glyph name={item.icon} size={size === "small" ? 14 : size === "large" ? 25 : 19} />}
    </span>
  );
}
