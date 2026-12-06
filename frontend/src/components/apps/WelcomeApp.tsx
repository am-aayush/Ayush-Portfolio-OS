import { PROFILE } from "../../data/profile";
import type { AppId } from "../../types/os";
import { Glyph } from "../shared/Glyph";

export function WelcomeApp({ open }: { open: (id: AppId) => void }) {
  return (
    <div className="welcome-app">
      <div className="portrait"><div className="portrait-head" /><div className="portrait-body" /></div>
      <div>
        <span className="eyebrow">{PROFILE.identity.eyebrow}</span>
        <h1>Hi, I'm {PROFILE.identity.firstName} <em>{PROFILE.identity.lastName}</em></h1>
        <p className="lead">{PROFILE.welcome.lead}</p>
        <p className="body-copy">{PROFILE.welcome.body}</p>
        <div className="button-row">
          <button className="primary" onClick={() => open("work")}>{PROFILE.welcome.primaryCta} <Glyph name="arrow" size={16} /></button>
          <button className="secondary" onClick={() => open("contact")}>{PROFILE.welcome.secondaryCta}</button>
        </div>
      </div>
    </div>
  );
}
