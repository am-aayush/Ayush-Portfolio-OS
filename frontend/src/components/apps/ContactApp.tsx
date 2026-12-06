import { FormEvent, useState } from "react";
import { PROFILE } from "../../data/profile";
import { submitContact } from "../../services/api";
import { Glyph } from "../shared/Glyph";

export function ContactApp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await submitContact({ name, email, message, website });
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send message right now.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="sent-state">
        <div className="sent-icon"><Glyph name="mail" size={28} /></div>
        <span className="eyebrow">{PROFILE.contact.sentEyebrow}</span>
        <h2>{PROFILE.contact.sentTitle}</h2>
        <p>{PROFILE.contact.sentBody}</p>
        <button className="secondary mt-4" onClick={() => setSent(false)}>Send another message</button>
      </div>
    );
  }

  return (
    <form className="contact-app" onSubmit={submit}>
      <div className="to-row"><span>To:</span><b>{PROFILE.identity.email}</b></div>
      <div className="subject"><strong>Subject</strong><span>{PROFILE.contact.subject}</span></div>
      <p>{PROFILE.contact.intro}</p>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
      />
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" minLength={2} maxLength={120} required />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" maxLength={254} required />
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Share your goals, timeline, or links..." minLength={10} maxLength={5000} required />
      </div>
      {error && <p role="alert" style={{ color: "#dc2626", fontSize: "12.5px", margin: 0 }}>{error}</p>}
      <button className="primary send-button" disabled={submitting}>
        {submitting ? "Sending..." : "Send message"} <Glyph name="arrow" size={16} />
      </button>
    </form>
  );
}
