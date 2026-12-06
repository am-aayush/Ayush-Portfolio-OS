import { useState } from "react";
import { isSafeHttpUrl } from "../../services/api";
import type { ProjectItem } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";
import { ProjectPreview } from "../shared/ProjectPreview";

export function WorkApp({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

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
        <button className="back-link" onClick={() => setSelected(null)}><Glyph name="back" size={16} /> Back to all projects</button>
        <div className="case-hero">
          <div>
            <span className="eyebrow">{selected.category} · CASE STUDY</span>
            <h2>{selected.name}</h2>
            <p>{selected.copy}</p>
            <div className="case-facts">
              <span><b>Role</b>Product design & engineering</span>
              <span><b>Focus</b>Performance and clarity</span>
            </div>
            <div className="button-row">
              <button className="primary" onClick={() => openExternal(selected.githubUrl)}>View on GitHub <Glyph name="external" size={15} /></button>
              <button className="secondary" onClick={() => openExternal(selected.liveUrl)}>Live preview</button>
            </div>
          </div>
          <ProjectPreview color={selected.color} name={selected.name} />
        </div>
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
            <button className="project-card" key={project.slug ?? project.name} onClick={() => setSelected(project)}>
              <ProjectPreview color={project.color} name={project.name} />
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
