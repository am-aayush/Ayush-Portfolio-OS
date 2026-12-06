import { PROFILE } from "../../data/profile";
import { Glyph } from "../shared/Glyph";

export function BinApp() {
  return (
    <div className="bin-app">
      <div className="empty-bin">
        <Glyph name="trash" size={50} />
        <h2>{PROFILE.recycleBin.title}</h2>
        <p>{PROFILE.recycleBin.subtitle}</p>
      </div>
      <small>{PROFILE.recycleBin.footnote}</small>
    </div>
  );
}
