import { PROFILE } from "../../data/profile";
import { isSafeHttpUrl } from "../../services/api";
import { Glyph } from "../shared/Glyph";

export function AboutApp({ resumeUrl }: { resumeUrl?: string | null }) {
  const handleResume = () => {
    if (isSafeHttpUrl(resumeUrl)) {
      window.open(resumeUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="padded app-scroll about-app">
      <div className="about-hero">
        <div className="portrait small"><div className="portrait-head" /><div className="portrait-body" /></div>
        <div>
          <span className="eyebrow">{PROFILE.about.eyebrow}</span>
          <h2>
            {PROFILE.about.headlineLines[0]}
            <br />
            {PROFILE.about.headlineLines[1]}
          </h2>
        </div>
      </div>
      <p className="about-copy">{PROFILE.about.bio}</p>
      <div className="about-grid">
        <section>
          <h3>Tech stack</h3>
          {PROFILE.about.skillGroups.map(([label, ...skills]) => (
            <div className="skill-row" key={label}>
              <b>{label}</b>
              <div className="tags">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
            </div>
          ))}
        </section>
        <section>
          <h3>Now & before</h3>
          <div className="timeline">
            {PROFILE.about.timeline.map((item) => (
              <div key={item.title}>
                <i />
                <b>{item.title}</b>
                <span>{item.description}</span>
              </div>
            ))}
          </div>
          <button className="primary resume-btn" onClick={handleResume}><Glyph name="download" size={16} /> Download Resume</button>
        </section>
      </div>
    </div>
  );
}
