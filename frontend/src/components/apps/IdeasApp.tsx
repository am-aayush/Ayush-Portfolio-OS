export function IdeasApp() {
  return (
    <div className="notepad-app">
      <div className="notepad-menu">File&nbsp;&nbsp; Edit&nbsp;&nbsp; View</div>
      <textarea
        defaultValue={"Build software that feels instant.\n\nKeep the interface quieter than the problem.\n\nShip the smallest useful version, then listen.\n\nExplore: local-first AI workflows."}
        aria-label="ideas.txt editor"
      />
    </div>
  );
}
