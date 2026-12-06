import type { AppId } from "../../types/os";
import { Glyph } from "../shared/Glyph";

export function WelcomeApp({ open }: { open: (id: AppId) => void }) {
  return (
    <div className="welcome-app">
      <div className="portrait"><div className="portrait-head" /><div className="portrait-body" /></div>
      <div>
        <span className="eyebrow">SOFTWARE DEVELOPER · INDIA</span>
        <h1>Hi, I'm Ayush <em>Maurya</em></h1>
        <p className="lead">Full-stack & desktop developer. I design, code and ship fast, low-overhead software.</p>
        <p className="body-copy">This is my desktop. Everything on it is something I designed, coded or shipped: products, experiments, and client work. Open anything.</p>
        <div className="button-row">
          <button className="primary" onClick={() => open("work")}>See my work <Glyph name="arrow" size={16} /></button>
          <button className="secondary" onClick={() => open("contact")}>Start a project</button>
        </div>
      </div>
    </div>
  );
}
