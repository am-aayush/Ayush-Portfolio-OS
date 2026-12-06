import { useEffect, useState } from "react";
import { apps } from "../../data/apps";
import type { AppId, WinState } from "../../types/os";
import { AppIcon } from "../shared/AppIcon";
import { Glyph } from "../shared/Glyph";

interface TaskbarProps {
  windows: WinState[];
  active?: AppId;
  open: (id: AppId) => void;
  startOpen: boolean;
  setStartOpen: (value: boolean) => void;
  showSearch: () => void;
  dark: boolean;
  setDark: (value: boolean) => void;
  openToWork?: boolean;
}

export function Taskbar({ windows, active, open, startOpen, setStartOpen, showSearch, dark, setDark, openToWork = false }: TaskbarProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pinned: AppId[] = ["work", "about", "products", "terminal", "contact"];

  return (
    <div className="taskbar">
      <div className="task-center">
        <button
          type="button"
          className={`task-icon start-button ${startOpen ? "selected" : ""}`}
          onClick={() => setStartOpen(!startOpen)}
          aria-label="Start"
          aria-expanded={startOpen}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="win11-start-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4cc2ff" />
                <stop offset="50%" stopColor="#0078d4" />
                <stop offset="100%" stopColor="#005a9e" />
              </linearGradient>
            </defs>
            <rect x="2" y="2" width="9.25" height="9.25" rx="1" fill="url(#win11-start-grad)" />
            <rect x="12.75" y="2" width="9.25" height="9.25" rx="1" fill="url(#win11-start-grad)" />
            <rect x="2" y="12.75" width="9.25" height="9.25" rx="1" fill="url(#win11-start-grad)" />
            <rect x="12.75" y="12.75" width="9.25" height="9.25" rx="1" fill="url(#win11-start-grad)" />
          </svg>
        </button>
        <button className="search-pill" onClick={showSearch}>
          <Glyph name="search" size={16} />
          <span>Search</span>
          <kbd>Ctrl K</kbd>
        </button>
        {pinned.map((id) => {
          const running = windows.find((win) => win.id === id);
          return (
            <button
              key={id}
              data-task-app={id}
              className={`task-icon app-task ${active === id ? "selected" : ""} ${running ? "running" : ""}`}
              onClick={() => open(id)}
              aria-label={apps[id].title}
            >
              <AppIcon app={id} />
            </button>
          );
        })}
      </div>
      <div className="system-tray">
        {openToWork && <span className="work-status"><i /> Open to work</span>}
        <button onClick={() => setDark(!dark)} aria-label="Toggle theme">
          <Glyph name={dark ? "sun" : "moon"} size={17} />
        </button>
        <Glyph name="wifi" size={17} />
        <Glyph name="volume" size={17} />
        <time>
          <b>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</b>
          <span>{now.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "numeric" })}</span>
        </time>
      </div>
    </div>
  );
}
