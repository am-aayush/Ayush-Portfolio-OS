import { PROFILE } from "../../data/profile";
import { trackEvent } from "../../services/analytics";
import { isSafeHttpUrl } from "../../services/api";
import { Glyph } from "../shared/Glyph";

export function AboutApp({ resumeUrl }: { resumeUrl?: string | null }) {
  const hasResume = isSafeHttpUrl(resumeUrl);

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
          {hasResume && (
            <a
              className="primary resume-btn"
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              download="Ayush-Maurya-Resume.pdf"
              onClick={() => trackEvent("resume_click", "about")}
              style={{ textDecoration: "none" }}
            >
              <Glyph name="download" size={16} /> Download Resume
            </a>
          )}
        </section>
      </div>
    </div>
  );
}
