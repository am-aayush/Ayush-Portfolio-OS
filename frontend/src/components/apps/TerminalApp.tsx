import { FormEvent, useRef, useState } from "react";
import { PROFILE } from "../../data/profile";
import type { AppId } from "../../types/os";
import type { ProductItem, ProjectItem } from "../../types/portfolio";

export function TerminalApp({
  setDark,
  open,
  projects = [],
  products = [],
}: {
  setDark: (value: boolean) => void;
  open: (id: AppId) => void;
  projects?: ProjectItem[];
  products?: ProductItem[];
}) {
  const [lines, setLines] = useState<string[]>([PROFILE.terminal.banner, "Type 'help' to see available commands.", ""]);
  const [command, setCommand] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const run = (event: FormEvent) => {
    event.preventDefault();
    const cmd = command.trim().toLowerCase();
    const projectList = projects.length > 0 ? projects.map((p) => p.name).join(" · ") : "No published projects loaded.";
    const productList = products.length > 0 ? products.map((p) => p.name).join(" · ") : "No published products loaded.";

    const outputs: Record<string, string> = {
      help: "Commands: about, projects, products, skills, contact, theme, clear",
      about: PROFILE.terminal.about,
      projects: projectList,
      products: productList,
      skills: PROFILE.terminal.skills,
      contact: "Opening new message...",
      theme: "Theme toggled.",
    };
    if (cmd === "clear") setLines([]);
    else {
      setLines((old) => [...old, `C:\\Portfolio> ${command}`, outputs[cmd] || `Command not found: ${cmd || "(empty)"}`, ""]);
      if (cmd === "theme") setDark(!document.documentElement.classList.contains("dark"));
      if (cmd === "contact") open("contact");
    }
    setCommand("");
  };

  return (
    <div className="terminal-app" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-lines">
        {lines.map((line, i) => <div key={`${line}-${i}`}>{line || "\u00a0"}</div>)}
      </div>
      <form onSubmit={run}>
        <span>C:\Portfolio&gt;</span>
        <input ref={inputRef} value={command} onChange={(e) => setCommand(e.target.value)} autoFocus aria-label="Terminal command" />
      </form>
    </div>
  );
}
