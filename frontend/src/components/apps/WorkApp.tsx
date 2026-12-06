import { useEffect, useState } from "react";
import { trackEvent } from "../../services/analytics";
import { isSafeHttpUrl } from "../../services/api";
import type { ProjectItem } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";
import { ProjectPreview } from "../shared/ProjectPreview";

interface WorkAppProps {
  projects: ProjectItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  selectedSlug?: string | null;
  onSelectSlug?: (slug: string | null) => void;
}

export function WorkApp({ projects, loading, error, onRetry, selectedSlug, onSelectSlug }: WorkAppProps) {
  const [filter, setFilter] = useState("All");
  const [internalSlug, setInternalSlug] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxUrl) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxUrl(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxUrl]);

  const activeSlug = selectedSlug !== undefined ? selectedSlug : internalSlug;
  const selectProject = (slug: string | null) => {
    if (slug) trackEvent("project_view", slug);
    if (onSelectSlug) onSelectSlug(slug);
    else setInternalSlug(slug);
  };
  const selected = activeSlug ? projects.find((p) => (p.slug ?? p.name) === activeSlug) ?? null : null;

  if (loading) {
    return (
      <div className="padded app-scroll">
        <span className="eyebrow">SELECTED WORK</span>
        <h2>Loading projects...</h2>
        <p className="section-intro">Fetching projects from the database.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="padded app-scroll">
        <span className="eyebrow">SELECTED WORK</span>
        <h2>Unable to load projects</h2>
        <p className="section-intro">{error}</p>
        <button className="primary" onClick={onRetry}>Retry</button>
      </div>
    );
  }

  const baseCategories = ["Web Apps", "Desktop & Systems", "AI & Agents"];
  const extraCategories = Array.from(new Set(projects.map((p) => p.category))).filter(
    (cat) => !baseCategories.includes(cat),
  );
  const categories = [...baseCategories, ...extraCategories].filter((cat) =>
    projects.some((p) => p.category === cat),
  );
  const filters: [string, number][] = [
    ["All", projects.length],
    ...categories.map((cat): [string, number] => [cat, projects.filter((p) => p.category === cat).length]),
  ];

  const openExternal = (url: string | null | undefined) => {
    if (isSafeHttpUrl(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (selected) {
    const tags =
      selected.techStack && selected.techStack.length > 0
        ? selected.techStack
        : [selected.stack, "Typed modules", "Git", "CI/CD", "Responsive UI", "Accessibility"];

    return (
      <div className="case-study">
        <button className="back-link" onClick={() => selectProject(null)}><Glyph name="back" size={16} /> Back to all projects</button>
        <div className="case-hero">
          <div>
            <span className="eyebrow">{selected.category} · CASE STUDY</span>
            <h2>{selected.name}</h2>
            <p>{selected.copy}</p>
            <div className="case-facts">
              <span><b>Role</b>Product design & engineering</span>
              <span><b>Focus</b>Performance and clarity</span>
            </div>
            {(isSafeHttpUrl(selected.githubUrl) || isSafeHttpUrl(selected.liveUrl)) && (
              <div className="button-row">
                {isSafeHttpUrl(selected.githubUrl) && (
                  <button className="primary" onClick={() => openExternal(selected.githubUrl)}>View on GitHub <Glyph name="external" size={15} /></button>
                )}
                {isSafeHttpUrl(selected.liveUrl) && (
                  <button className="secondary" onClick={() => openExternal(selected.liveUrl)}>Live preview</button>
                )}
              </div>
            )}
          </div>
          {isSafeHttpUrl(selected.thumbnailUrl) ? (
            <button
              type="button"
              onClick={() => setLightboxUrl(selected.thumbnailUrl ?? null)}
              aria-label={`View full image for ${selected.name}`}
              style={{ border: 0, padding: 0, background: "transparent", cursor: "zoom-in", display: "block", width: "100%" }}
            >
              <ProjectPreview color={selected.color} name={selected.name} thumbnailUrl={selected.thumbnailUrl} />
            </button>
          ) : (
            <ProjectPreview color={selected.color} name={selected.name} thumbnailUrl={selected.thumbnailUrl} />
          )}
        </div>
        {lightboxUrl && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} full image`}
            onClick={() => setLightboxUrl(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9000,
              background: "rgba(0, 0, 0, 0.78)",
              backdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px",
              cursor: "zoom-out",
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close image preview"
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                width: "36px",
                height: "36px",
                borderRadius: "9999px",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(20,20,20,0.75)",
                color: "#ffffff",
                fontSize: "18px",
                cursor: "pointer",
                display: "grid",
                placeItems: "center",
              }}
            >
              ×
            </button>
            <img
              src={lightboxUrl}
              alt={selected.name}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "92vw",
                maxHeight: "85vh",
                objectFit: "contain",
                borderRadius: "12px",
                boxShadow: "0 20px 60px rgba(0, 0, 0, 0.55)",
                cursor: "default",
              }}
            />
          </div>
        )}
        <div className="case-columns">
          <section>
            <span className="section-number">01</span>
            <h3>The problem</h3>
            <p>{selected.problem ?? "Great software often becomes noisy as it grows. This project began with a smaller question: what is the least interface needed to complete the work confidently?"}</p>
          </section>
          <section>
            <span className="section-number">02</span>
            <h3>Architecture</h3>
            <p>{selected.architecture ?? "A modular, typed core keeps UI, data, and platform services independent. The result is easier to test, faster to change, and intentionally light."}</p>
          </section>
          <section className="stack-breakdown">
            <span className="section-number">03</span>
            <h3>Technical breakdown</h3>
            <div className="tags">
              {tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          </section>
        </div>
      </div>
    );
  }

  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);
  return (
    <div className="work-app">
      <aside className="filter-list">
        {filters.map(([name, count]) => (
          <button key={name} className={filter === name ? "active" : ""} onClick={() => setFilter(name)}>
            <span>{name}</span><b>{count}</b>
          </button>
        ))}
      </aside>
      <main className="work-main">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SELECTED WORK</span>
            <h2>Projects & Case Studies</h2>
            <p>A curated selection of web apps, desktop software, and AI systems I designed and built.</p>
          </div>
          <span className="count-chip">{shown.length} projects</span>
        </div>
        <div className="project-grid">
          {shown.map((project) => (
            <button className="project-card" key={project.slug ?? project.name} onClick={() => selectProject(project.slug ?? project.name)}>
              <ProjectPreview color={project.color} name={project.name} thumbnailUrl={project.thumbnailUrl} />
              <div className="card-copy">
                <h3>{project.name}</h3>
                <p>{project.copy}</p>
                <span className="tag">{project.stack}</span>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
