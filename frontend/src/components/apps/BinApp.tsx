import { Glyph } from "../shared/Glyph";

export function BinApp() {
  return (
    <div className="bin-app">
      <div className="empty-bin">
        <Glyph name="trash" size={50} />
        <h2>The Recycle Bin is empty.</h2>
        <p>Nothing to restore. Nothing to clean up.</p>
      </div>
      <small>Restore is disabled, on purpose.</small>
    </div>
  );
}
