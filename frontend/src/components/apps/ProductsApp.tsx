import { isSafeHttpUrl } from "../../services/api";
import type { ProductItem } from "../../types/portfolio";
import { Glyph } from "../shared/Glyph";

interface ProductsAppProps {
  products: ProductItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ProductsApp({ products, loading, error, onRetry }: ProductsAppProps) {
  const openExternal = (url: string | null | undefined) => {
    if (isSafeHttpUrl(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (loading) {
    return (
      <div className="padded app-scroll">
        <span className="eyebrow">SHIPPED SOFTWARE</span>
        <h2>Loading products...</h2>
        <p className="section-intro">Fetching products from the database.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="padded app-scroll">
        <span className="eyebrow">SHIPPED SOFTWARE</span>
        <h2>Unable to load products</h2>
        <p className="section-intro">{error}</p>
        <button className="primary" onClick={onRetry}>Retry</button>
      </div>
    );
  }

  return (
    <div className="padded app-scroll">
      <span className="eyebrow">SHIPPED SOFTWARE</span>
      <h2>Products</h2>
      <p className="section-intro">Things I design, build, and maintain with care.</p>
      <div className="product-list">
        {products.map((product) => (
          <article className="product-row" key={product.slug ?? product.name}>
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
            <div className="product-copy">
              <h3>{product.name}</h3>
              <p>{product.copy}</p>
              <span className="tag">{product.stack}</span>
            </div>
            {(isSafeHttpUrl(product.githubUrl) || isSafeHttpUrl(product.liveUrl)) && (
              <div className="product-actions">
                {isSafeHttpUrl(product.githubUrl) && (
                  <button className="secondary" onClick={() => openExternal(product.githubUrl)}>View on GitHub</button>
                )}
                {isSafeHttpUrl(product.liveUrl) && (
                  <button className="primary" onClick={() => openExternal(product.liveUrl)}>{product.ctaLabel ?? "Live Demo"} <Glyph name="external" size={14} /></button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
