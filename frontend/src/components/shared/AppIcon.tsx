import { apps } from "../../data/apps";
import type { AppId } from "../../types/os";
import { Glyph } from "./Glyph";

const WIN11_ICONS = new Set(["folder", "user", "box", "terminal", "mail", "file", "trash"]);

const SIZE_PX: Record<"small" | "normal" | "large", number> = {
  small: 22,
  normal: 32,
  large: 40,
};

export function AppIcon({ app, size = "normal" }: { app: AppId; size?: "small" | "normal" | "large" }) {
  const item = apps[app];

  if (WIN11_ICONS.has(item.icon)) {
    const px = SIZE_PX[size];
    return (
      <img
        src={`/icons/win11/${item.icon}.svg`}
        alt=""
        aria-hidden="true"
        width={px}
        height={px}
        decoding="async"
        className={`win-app-img ${size}`}
      />
    );
  }

  return (
    <span className={`app-icon ${item.tone} ${size}`}>
      {item.icon === "AM" ? null : <Glyph name={item.icon} size={size === "small" ? 14 : size === "large" ? 25 : 19} />}
    </span>
  );
}
