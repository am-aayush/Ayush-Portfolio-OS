export function ProjectPreview({ color, name }: { color: string; name: string }) {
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
