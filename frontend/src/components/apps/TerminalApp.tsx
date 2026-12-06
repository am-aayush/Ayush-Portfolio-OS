import { FormEvent, useRef, useState } from "react";
import type { AppId } from "../../types/os";

export function TerminalApp({ setDark, open }: { setDark: (value: boolean) => void; open: (id: AppId) => void }) {
  const [lines, setLines] = useState<string[]>(["Ayush OS Terminal [Version 1.0.0]", "Type 'help' to see available commands.", ""]);
  const [command, setCommand] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const run = (event: FormEvent) => {
    event.preventDefault();
    const cmd = command.trim().toLowerCase();
    const outputs: Record<string, string> = {
      help: "Commands: about, projects, skills, contact, theme, clear",
      about: "Ayush Maurya — full-stack & desktop developer. I ship fast, focused software.",
      projects: "Dynamic Ledge · SolveEase Workspace · CASCADE Portal · Harvey Engine",
      skills: "C++ · C# · TypeScript · React · Next.js · WinUI 3 · Docker · Linux",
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
