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

export function Taskbar({ windows, active, open, startOpen, setStartOpen, showSearch, dark, setDark, openToWork = true }: TaskbarProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pinned: AppId[] = ["work", "about", "products", "terminal", "contact"];

  return (
    <div className="taskbar">
      <div className="task-center">
        <button className={`task-icon start-button ${startOpen ? "selected" : ""}`} onClick={() => setStartOpen(!startOpen)} aria-label="Start">
          <span>AM</span>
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
