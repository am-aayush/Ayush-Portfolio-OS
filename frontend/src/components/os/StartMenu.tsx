import { useState } from "react";
import type { AppId } from "../../types/os";
import { AppIcon } from "../shared/AppIcon";
import { Glyph } from "../shared/Glyph";

export function StartMenu({ open, close, simple }: { open: (id: AppId) => void; close: () => void; simple: () => void }) {
  const [query, setQuery] = useState("");
  const pinned: { id: AppId; label: string }[] = [
    { id: "work", label: "Work" },
    { id: "about", label: "About me" },
    { id: "products", label: "Products" },
    { id: "terminal", label: "Terminal" },
    { id: "about", label: "Resume" },
    { id: "contact", label: "Contact" },
    { id: "work", label: "Dynamic Ledge" },
    { id: "work", label: "SolveEase" },
    { id: "work", label: "CASCADE" },
  ];
  const recommended = [
    ["work", "Dynamic Ledge for Windows", "Featured desktop app"],
    ["work", "SolveEase Workspace", "Web platform"],
    ["work", "CASCADE Portal", "Club platform"],
    ["work", "Work", "All case studies"],
    ["about", "About Me & Resume", "Bio & tech stack"],
    ["contact", "Contact", "Start a project"],
  ] as const;

  const visible = pinned.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="start-menu glass-popover">
      <label className="menu-search">
        <Glyph name="search" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for projects, products, skills, and pages" />
      </label>
      <div className="menu-section">
        <h3>Pinned</h3>
        <div className="pinned-grid">
          {visible.map((item, i) => (
            <button
              key={`${item.label}-${i}`}
              onClick={() => {
                open(item.id);
                close();
              }}
            >
              <AppIcon app={item.id} size="large" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      {!query && (
        <div className="menu-section recommended">
          <h3>Recommended</h3>
          <div className="recommended-grid">
            {recommended.map(([id, title, subtitle]) => (
              <button
                key={title}
                onClick={() => {
                  open(id);
                  close();
                }}
              >
                <AppIcon app={id} />
                <span>
                  <b>{title}</b>
                  <small>{subtitle}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <footer>
        <div className="menu-person">
          <span className="mini-avatar">AM</span>
          <b>Ayush Maurya</b>
        </div>
        <button className="simple-button" onClick={simple}>
          <Glyph name="grid" size={16} /> Simple view
        </button>
      </footer>
    </div>
  );
}
