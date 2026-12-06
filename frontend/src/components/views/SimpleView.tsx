import type { PortfolioPayload } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";
import { ProjectPreview } from "../shared/ProjectPreview";

export function SimpleView({ setDesktop, portfolio }: { setDesktop: () => void; portfolio: PortfolioPayload }) {
  const featured = portfolio.projects.filter((project) => project.isFeatured);
  const visibleProjects = (featured.length > 0 ? featured : portfolio.projects).slice(0, 3);
  return (
    <main className="simple-view">
      <nav>
        <div className="brand"><span>AM</span><b>Ayush Maurya</b></div>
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
        <span className="eyebrow">FULL-STACK & DESKTOP DEVELOPER</span>
        <h1>Software with less noise<br />and <em>more intent.</em></h1>
        <p>I design and ship fast web products, native Windows experiences, and useful AI systems.</p>
        <div className="button-row">
          <a className="primary button-link" href="#work">Explore my work <Glyph name="arrow" size={16} /></a>
          <a className="secondary button-link" href="#contact">Start a project</a>
        </div>
      </section>
      <section id="work" className="simple-section">
        <span className="eyebrow">FEATURED PROJECTS</span>
        <h2>Selected work</h2>
        <div className="simple-projects">
          {visibleProjects.map((project) => (
            <article key={project.slug ?? project.name}>
              <ProjectPreview color={project.color} name={project.name} />
              <h3>{project.name}</h3>
              <p>{project.copy}</p>
              <span className="tag">{project.stack}</span>
            </article>
          ))}
        </div>
      </section>
      <section id="products" className="simple-section contrast">
        <span className="eyebrow">PRODUCTS</span>
        <h2>Built to be used.</h2>
        <div className="simple-products">
          {portfolio.products.map((product) => (
            <article key={product.slug ?? product.name}>
              <div className="product-mark">{product.icon}</div>
              <h3>{product.name}</h3>
              <p>{product.copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="about" className="simple-section about-simple">
        <div>
          <span className="eyebrow">ABOUT</span>
          <h2>I make complex systems feel straightforward.</h2>
        </div>
        <div>
          <p>I'm Ayush Maurya, a developer studying Computer Science with AI & ML. I build across the stack, from C++ and native Windows interfaces to modern React products.</p>
          <div className="tags">
            {["C++", "C#", "TypeScript", "React", "Next.js", "WinUI 3", "Docker", "Linux"].map((skill) => <span key={skill}>{skill}</span>)}
          </div>
        </div>
      </section>
      <section id="contact" className="simple-contact">
        <span className="eyebrow">HAVE A PROJECT IN MIND?</span>
        <h2>Let's build something useful.</h2>
        <a className="primary button-link" href="mailto:hello@ayushmaurya.dev">hello@ayushmaurya.dev <Glyph name="arrow" size={17} /></a>
      </section>
      <footer className="simple-footer">
        © {new Date().getFullYear()} Ayush Maurya <span>Designed and built with intent.</span>
      </footer>
    </main>
  );
}
