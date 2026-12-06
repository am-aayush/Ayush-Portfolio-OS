import { isSafeHttpUrl } from "../../services/api";
import type { ProductItem } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";

export function ProductsApp({ products }: { products: ProductItem[] }) {
  const openExternal = (url: string | null | undefined) => {
    if (isSafeHttpUrl(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="padded app-scroll">
      <span className="eyebrow">SHIPPED SOFTWARE</span>
      <h2>Products</h2>
      <p className="section-intro">Things I design, build, and maintain with care.</p>
      <div className="product-list">
        {products.map((product) => (
          <article className="product-row" key={product.slug ?? product.name}>
            <div className="product-mark">{product.icon}</div>
            <div className="product-copy">
              <h3>{product.name}</h3>
              <p>{product.copy}</p>
              <span className="tag">{product.stack}</span>
            </div>
            <div className="product-actions">
              <button className="secondary" onClick={() => openExternal(product.githubUrl)}>View on GitHub</button>
              <button className="primary" onClick={() => openExternal(product.liveUrl)}>{product.ctaLabel ?? "Live Demo"} <Glyph name="external" size={14} /></button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
