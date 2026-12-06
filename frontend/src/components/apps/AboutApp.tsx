import { isSafeHttpUrl } from "../../services/api";
import { Glyph } from "../shared/Glyph";

export function AboutApp({ resumeUrl }: { resumeUrl?: string | null }) {
  const skillGroups = [
    ["Languages", "C++", "C#", "TypeScript"],
    ["Web", "React", "Vite", "Next.js", "Tailwind"],
    ["Systems", ".NET", "WinUI 3", "Linux", "Docker", "Git"],
  ];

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
          <span className="eyebrow">ABOUT ME</span>
          <h2>Builder by instinct.<br />Engineer by practice.</h2>
        </div>
      </div>
      <p className="about-copy">I'm Ayush, a software developer focused on polished web products, native Windows experiences, and intelligent systems. I care about speed, clarity, and the details that make software feel trustworthy.</p>
      <div className="about-grid">
        <section>
          <h3>Tech stack</h3>
          {skillGroups.map(([label, ...skills]) => (
            <div className="skill-row" key={label}>
              <b>{label}</b>
              <div className="tags">{skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
            </div>
          ))}
        </section>
        <section>
          <h3>Now & before</h3>
          <div className="timeline">
            <div><i /><b>B.Tech CSE, AI & ML</b><span>Building a broad foundation in software and intelligent systems.</span></div>
            <div><i /><b>Co-organizer, CASCADE Coding Club</b><span>Creating events and spaces for developers to learn together.</span></div>
          </div>
          <button className="primary resume-btn" onClick={handleResume}><Glyph name="download" size={16} /> Download Resume</button>
        </section>
      </div>
    </div>
  );
}
