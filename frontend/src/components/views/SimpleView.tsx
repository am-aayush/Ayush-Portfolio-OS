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
        <div className="brand"><span>{PROFILE.identity.initials}</span><b>{PROFILE.identity.fullName}</b></div>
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
          <p>Loading projects...</p>
        ) : error ? (
          <div className="button-row">
            <p>{error}</p>
            <button className="primary" onClick={onRetry}>Retry</button>
          </div>
        ) : (
          <div className="simple-projects">
            {visibleProjects.map((project) => (
              <article key={project.slug ?? project.name}>
                <ProjectPreview color={project.color} name={project.name} thumbnailUrl={project.thumbnailUrl} />
                <h3>{project.name}</h3>
                <p>{project.copy}</p>
                <span className="tag">{project.stack}</span>
              </article>
            ))}
          </div>
        )}
      </section>
      <section id="products" className="simple-section contrast">
        <span className="eyebrow">PRODUCTS</span>
        <h2>Built to be used.</h2>
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <div className="simple-products">
            {products.map((product) => (
              <article key={product.slug ?? product.name}>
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
