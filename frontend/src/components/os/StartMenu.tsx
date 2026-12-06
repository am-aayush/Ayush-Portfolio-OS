import { useEffect, useRef, useState } from "react";
import { PROFILE } from "../../data/profile";
import { isSafeHttpUrl } from "../../services/api";
import type { AppId } from "../../types/os";
import type { PortfolioPayload } from "../../types/portfolio";
import { AppIcon } from "../shared/AppIcon";
import { Glyph } from "../shared/Glyph";

export function StartMenu({
  isOpen,
  open,
  openProject,
  close,
  simple,
  portfolio,
}: {
  isOpen: boolean;
  open: (id: AppId) => void;
  openProject: (slug: string) => void;
  close: () => void;
  simple: () => void;
  portfolio: PortfolioPayload | null;
}) {
  const [query, setQuery] = useState("");
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
      setQuery("");
    }, 160);
    return () => window.clearTimeout(timer);
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (menuRef.current?.contains(target)) return;
      if (target.closest(".start-button")) return;
      close();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, close]);

  if (!rendered) return null;

  const resumeUrl = portfolio?.settings.resumeUrl;
  const liveProjects = portfolio?.projects ?? [];
  const liveProducts = portfolio?.products ?? [];

  const pinned: { id: AppId; label: string; href?: string; projectSlug?: string }[] = [
    { id: "work", label: "Work" },
    { id: "about", label: "About me" },
    { id: "products", label: "Products" },
    { id: "terminal", label: "Terminal" },
    { id: "about", label: "Resume", href: isSafeHttpUrl(resumeUrl) ? resumeUrl : undefined },
    { id: "contact", label: "Contact" },
    ...liveProjects.slice(0, 3).map((p) => ({ id: "work" as AppId, label: p.name, projectSlug: p.slug })),
  ];

  const recommended: { id: AppId; title: string; subtitle: string; projectSlug?: string }[] = [
    ...liveProjects.slice(0, 3).map((p) => ({
      id: "work" as AppId,
      title: p.name,
      subtitle: p.isFeatured ? `Featured · ${p.category}` : p.category,
      projectSlug: p.slug,
    })),
    { id: "work", title: "Work", subtitle: `${liveProjects.length} case studies` },
    { id: "products", title: "Products", subtitle: `${liveProducts.length} shipped products` },
    { id: "contact", title: "Contact", subtitle: "Start a project" },
  ];

  const q = query.trim().toLowerCase();
  const visiblePinned = pinned.filter((item) => item.label.toLowerCase().includes(q));
  const matchedProjects = q
    ? liveProjects
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.techStack ?? []).some((t) => t.toLowerCase().includes(q)),
        )
        .filter((p) => !visiblePinned.some((v) => v.label === p.name))
    : [];
  const matchedProducts = q
    ? liveProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.techBadges ?? []).some((t) => t.toLowerCase().includes(q)),
      )
    : [];

  return (
    <div ref={menuRef} className={`start-menu glass-popover ${closing ? "closing" : ""}`}>
      <label className="menu-search">
        <Glyph name="search" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for projects, products, skills, and pages"
        />
      </label>
      <div className="menu-section">
        <h3>{q ? "Results" : "Pinned"}</h3>
        <div className="pinned-grid">
          {visiblePinned.map((item, i) => (
            <button
              key={`${item.label}-${i}`}
              onClick={() => {
                if (item.href) {
                  window.open(item.href, "_blank", "noopener,noreferrer");
                } else if (item.projectSlug) {
                  openProject(item.projectSlug);
                } else {
                  open(item.id);
                }
                close();
              }}
            >
              <AppIcon app={item.id} size="large" />
              <span>{item.label}</span>
            </button>
          ))}
          {matchedProjects.map((p) => (
            <button
              key={`proj-${p.slug}`}
              onClick={() => {
                openProject(p.slug ?? p.name);
                close();
              }}
            >
              <AppIcon app="work" size="large" />
              <span>{p.name}</span>
            </button>
          ))}
          {matchedProducts.map((p) => (
            <button
              key={`prod-${p.slug}`}
              onClick={() => {
                open("products");
                close();
              }}
            >
              <AppIcon app="products" size="large" />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>
      {!q && (
        <div className="menu-section recommended">
          <h3>Recommended</h3>
          <div className="recommended-grid">
            {recommended.slice(0, 6).map((item) => (
              <button
                key={`${item.id}-${item.title}`}
                onClick={() => {
                  if (item.projectSlug) openProject(item.projectSlug);
                  else open(item.id);
                  close();
                }}
              >
                <AppIcon app={item.id} />
                <span>
                  <b>{item.title}</b>
                  <small>{item.subtitle}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <footer>
        <div className="menu-person">
          <span className="mini-avatar">{PROFILE.identity.initials}</span>
          <b>{PROFILE.identity.fullName}</b>
        </div>
        <button className="simple-button" onClick={simple}>
          <Glyph name="grid" size={16} /> Simple view
        </button>
      </footer>
    </div>
  );
}
