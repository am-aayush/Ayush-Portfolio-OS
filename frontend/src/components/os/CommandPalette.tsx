import { useState } from "react";
import { apps } from "../../data/apps";
import type { AppId } from "../../types/os";
import { AppIcon } from "../shared/AppIcon";
import { Glyph } from "../shared/Glyph";

export function CommandPalette({ open, close }: { open: (id: AppId) => void; close: () => void }) {
  const [query, setQuery] = useState("");
  const options = (Object.keys(apps) as AppId[])
    .filter((id) => !["ideas", "bin"].includes(id))
    .filter((id) => `${apps[id].title} ${apps[id].route}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="palette-backdrop" onPointerDown={close}>
      <div className="command-palette glass-popover" onPointerDown={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Glyph name="search" size={22} />
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Ayush OS..." />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-results">
          <small>APPS & PAGES</small>
          {options.map((id) => (
            <button
              key={id}
              onClick={() => {
                open(id);
                close();
              }}
            >
              <AppIcon app={id} />
              <span>
                <b>{apps[id].title}</b>
                <small>{apps[id].route}</small>
              </span>
              <kbd>↵</kbd>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
