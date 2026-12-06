import { isSafeHttpUrl } from "../../services/api";

export function ProjectPreview({
  color,
  name,
  thumbnailUrl,
}: {
  color: string;
  name: string;
  thumbnailUrl?: string | null;
}) {
  if (isSafeHttpUrl(thumbnailUrl)) {
    return (
      <div className={`project-preview ${color}`} style={{ padding: 0 }}>
        <img
          src={thumbnailUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>
    );
  }

  return (
    <div className={`project-preview ${color}`}>
      <div className="mock-sidebar"><i /><i /><i /><i /></div>
      <div className="mock-content">
        <span>{name.split(" ")[0]}</span>
        <div className="mock-hero" />
        <div className="mock-grid"><i /><i /><i /></div>
      </div>
    </div>
  );
}
