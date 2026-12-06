import type { AppId } from "../../types/os";
import { Glyph } from "../shared/Glyph";

interface MobileDockProps {
  active?: AppId;
  open: (id: AppId) => void;
  dark: boolean;
  setDark: (value: boolean) => void;
  simple: () => void;
}

export function MobileDock({ active, open, dark, setDark, simple }: MobileDockProps) {
  const items: { id: AppId; label: string; icon: string }[] = [
    { id: "welcome", label: "Home", icon: "grid" },
    { id: "work", label: "Work", icon: "folder" },
    { id: "about", label: "About", icon: "user" },
    { id: "contact", label: "Contact", icon: "mail" },
  ];

  return (
    <>
      <button className="mobile-simple-view" onClick={simple}>
        <Glyph name="grid" size={14} /> Simple view
      </button>
      <nav className="mobile-dock" aria-label="Mobile navigation">
        {items.map((item) => (
          <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => open(item.id)}>
            <Glyph name={item.icon} size={19} />
            <span>{item.label}</span>
          </button>
        ))}
        <button onClick={() => setDark(!dark)}>
          <Glyph name={dark ? "sun" : "moon"} size={19} />
          <span>Theme</span>
        </button>
      </nav>
    </>
  );
}
