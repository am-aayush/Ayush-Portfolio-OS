import { PROFILE } from "../../data/profile";

export function IdeasApp() {
  return (
    <div className="notepad-app">
      <div className="notepad-menu">File&nbsp;&nbsp; Edit&nbsp;&nbsp; View</div>
      <textarea
        defaultValue={PROFILE.ideas.defaultText}
        aria-label="ideas.txt editor"
      />
    </div>
  );
}
