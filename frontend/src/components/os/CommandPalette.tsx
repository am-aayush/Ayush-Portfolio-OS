import { useState } from "react";
import { apps } from "../../data/apps";
import type { AppId } from "../../types/os";
import type { PortfolioPayload } from "../../types/portfolio";
import { AppIcon } from "../shared/AppIcon";
import { Glyph } from "../shared/Glyph";

export function CommandPalette({
  open,
  openProject,
  close,
  portfolio,
}: {
  open: (id: AppId) => void;
  openProject: (slug: string) => void;
  close: () => void;
  portfolio: PortfolioPayload | null;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const options = (Object.keys(apps) as AppId[])
    .filter((id) => !["ideas", "bin"].includes(id))
    .filter((id) => `${apps[id].title} ${apps[id].route}`.toLowerCase().includes(q));

  const matchedProjects = q
    ? (portfolio?.projects ?? []).filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.techStack ?? []).some((t) => t.toLowerCase().includes(q)),
      )
    : [];

  const matchedProducts = q
    ? (portfolio?.products ?? []).filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.techBadges ?? []).some((t) => t.toLowerCase().includes(q)),
      )
    : [];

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
          {matchedProjects.length > 0 && (
            <>
              <small>PROJECTS</small>
              {matchedProjects.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => {
                    openProject(p.slug ?? p.name);
                    close();
                  }}
                >
                  <AppIcon app="work" />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.category} · {p.stack}</small>
                  </span>
                  <kbd>↵</kbd>
                </button>
              ))}
            </>
          )}
          {matchedProducts.length > 0 && (
            <>
              <small>PRODUCTS</small>
              {matchedProducts.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => {
                    open("products");
                    close();
                  }}
                >
                  <AppIcon app="products" />
                  <span>
                    <b>{p.name}</b>
                    <small>{p.stack}</small>
                  </span>
                  <kbd>↵</kbd>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
