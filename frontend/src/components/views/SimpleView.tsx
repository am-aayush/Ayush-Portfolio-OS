import { PROFILE } from "../../data/profile";
import { isSafeHttpUrl } from "../../services/api";
import type { PortfolioPayload } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";
import { ProjectPreview } from "../shared/ProjectPreview";

interface SimpleViewProps {
  setDesktop: () => void;
  portfolio: PortfolioPayload | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function SimpleView({ setDesktop, portfolio, loading, error, onRetry }: SimpleViewProps) {
  const projects = portfolio?.projects ?? [];
  const products = portfolio?.products ?? [];
  const featured = projects.filter((project) => project.isFeatured);
  const visibleProjects = (featured.length > 0 ? featured : projects).slice(0, 3);

  return (
    <main className="simple-view">
      <nav>
        <div className="brand"><b>{PROFILE.identity.fullName}</b></div>
        <div className="simple-links">
          <a href="#work">Work</a>
          <a href="#products">Products</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
        <button className="secondary desktop-switch" onClick={setDesktop}>
          <Glyph name="grid" size={16} /> Switch to Desktop OS
        </button>
      </nav>
      <section className="simple-hero">
        <span className="eyebrow">{PROFILE.simpleView.roleEyebrow}</span>
        <h1>{PROFILE.simpleView.heroTitlePrefix}<br />and <em>{PROFILE.simpleView.heroTitleAccent}</em></h1>
        <p>{PROFILE.simpleView.heroSubtitle}</p>
        <div className="button-row">
          <a className="primary button-link" href="#work">Explore my work <Glyph name="arrow" size={16} /></a>
          <a className="secondary button-link" href="#contact">Start a project</a>
        </div>
      </section>
      <section id="work" className="simple-section">
        <span className="eyebrow">FEATURED PROJECTS</span>
        <h2>Selected work</h2>
        {loading ? (
          <div className="simple-projects" aria-label="Loading projects">
            {[1, 2, 3].map((i) => (
              <article key={i} className="space-y-3">
                <div className="h-[210px] w-full rounded-[7px] bg-[#e9dfd3] animate-pulse" />
                <div className="h-5 w-2/3 mx-2 rounded bg-[#e9dfd3] animate-pulse" />
                <div className="h-4 w-5/6 mx-2 rounded bg-[#e9dfd3] animate-pulse" />
                <div className="h-6 w-24 mx-2 rounded bg-[#e9dfd3] animate-pulse" />
              </article>
            ))}
          </div>
        ) : error ? (
          <div className="button-row">
            <p>{error}</p>
            <button className="primary" onClick={onRetry}>Retry</button>
          </div>
        ) : visibleProjects.length === 0 ? (
          <p className="text-sm text-[#5f5852]">No published projects yet.</p>
        ) : (
          <div className="simple-projects">
            {visibleProjects.map((project) => (
              <article key={project.slug ?? project.name} className="flex flex-col justify-between">
                <div>
                  <ProjectPreview color={project.color} name={project.name} thumbnailUrl={project.thumbnailUrl} />
                  <h3>{project.name}</h3>
                  <p>{project.copy}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2">
                  <span className="tag m-0!">{project.stack}</span>
                  {(isSafeHttpUrl(project.githubUrl) || isSafeHttpUrl(project.liveUrl)) && (
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      {isSafeHttpUrl(project.githubUrl) && (
                        <a href={project.githubUrl} target="_blank" rel="noreferrer" className="hover:underline">
                          GitHub
                        </a>
                      )}
                      {isSafeHttpUrl(project.liveUrl) && (
                        <a href={project.liveUrl} target="_blank" rel="noreferrer" className="text-[#c92a14] hover:underline">
                          Live ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <section id="products" className="simple-section contrast">
        <span className="eyebrow">PRODUCTS</span>
        <h2>Built to be used.</h2>
        {loading ? (
          <div className="simple-products" aria-label="Loading products">
            {[1, 2, 3].map((i) => (
              <article key={i} className="space-y-4">
                <div className="h-10 w-10 rounded-lg bg-[#2a2624] animate-pulse" />
                <div className="h-5 w-1/2 rounded bg-[#2a2624] animate-pulse" />
                <div className="h-4 w-5/6 rounded bg-[#2a2624] animate-pulse" />
              </article>
            ))}
          </div>
        ) : error ? (
          <p>{error}</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-[#aaa29c]">No published products yet.</p>
        ) : (
          <div className="simple-products">
            {products.map((product) => (
              <article key={product.slug ?? product.name} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="product-mark" style={isSafeHttpUrl(product.thumbnailUrl) ? { padding: 0, overflow: "hidden" } : undefined}>
                    {isSafeHttpUrl(product.thumbnailUrl) ? (
                      <img
                        src={product.thumbnailUrl}
                        alt={product.name}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      product.icon
                    )}
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.copy}</p>
                </div>
                {(isSafeHttpUrl(product.githubUrl) || isSafeHttpUrl(product.liveUrl)) && (
                  <div className="flex items-center gap-4 text-xs font-semibold pt-2">
                    {isSafeHttpUrl(product.githubUrl) && (
                      <a href={product.githubUrl} target="_blank" rel="noreferrer" className="text-[#f7f3ee] hover:underline">
                        GitHub
                      </a>
                    )}
                    {isSafeHttpUrl(product.liveUrl) && (
                      <a href={product.liveUrl} target="_blank" rel="noreferrer" className="text-[#ff8a65] hover:underline">
                        Live ↗
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
      <section id="about" className="simple-section about-simple">
        <div>
          <span className="eyebrow">ABOUT</span>
          <h2>{PROFILE.simpleView.aboutHeading}</h2>
        </div>
        <div>
          <p>{PROFILE.simpleView.aboutBody}</p>
          <div className="tags">
            {PROFILE.simpleView.skills.map((skill) => <span key={skill}>{skill}</span>)}
          </div>
        </div>
      </section>
      <section id="contact" className="simple-contact">
        <span className="eyebrow">{PROFILE.simpleView.contactEyebrow}</span>
        <h2>{PROFILE.simpleView.contactHeading}</h2>
        <a className="primary button-link" href={`mailto:${PROFILE.identity.email}`}>{PROFILE.identity.email} <Glyph name="arrow" size={17} /></a>
      </section>
      <footer className="simple-footer">
        © {new Date().getFullYear()} {PROFILE.identity.fullName} <span>{PROFILE.simpleView.footerTagline}</span>
      </footer>
    </main>
  );
}
