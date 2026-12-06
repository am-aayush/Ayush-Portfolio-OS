/**
 * Central Portfolio Content & Personal Copy
 * -----------------------------------------
 * Edit this single file to update your name, bio, skills, timeline,
 * contact email, terminal responses, desktop notes, and Simple View text
 * across the entire Ayush OS portfolio.
 */

export const PROFILE = {
  identity: {
    firstName: "Ayush",
    lastName: "Maurya",
    fullName: "Ayush Maurya",
    initials: "AM",
    email: "hello@ayushmaurya.dev",
    eyebrow: "SOFTWARE DEVELOPER · INDIA",
    osFirstWord: "Ayush",
    osSecondWord: "OS.",
    stickyNoteLabel: "AYUSH'S NOTE",
  },

  welcome: {
    lead: "Full-stack & desktop developer. I design, code and ship fast, low-overhead software.",
    body: "This is my desktop. Everything on it is something I designed, coded or shipped: products, experiments, and client work. Open anything.",
    primaryCta: "See my work",
    secondaryCta: "Start a project",
  },

  about: {
    eyebrow: "ABOUT ME",
    headlineLines: ["Builder by instinct.", "Engineer by practice."] as const,
    bio: "I'm Ayush, a software developer focused on polished web products, native Windows experiences, and intelligent systems. I care about speed, clarity, and the details that make software feel trustworthy.",
    skillGroups: [
      ["Languages", "C++", "C#", "TypeScript"],
      ["Web", "React", "Vite", "Next.js", "Tailwind"],
      ["Systems", ".NET", "WinUI 3", "Linux", "Docker", "Git"],
    ] as const,
    timeline: [
      {
        title: "B.Tech CSE, AI & ML",
        description: "Building a broad foundation in software and intelligent systems.",
      },
      {
        title: "Co-organizer, CASCADE Coding Club",
        description: "Creating events and spaces for developers to learn together.",
      },
    ] as const,
  },

  contact: {
    subject: "Tell me about your project",
    intro: "Fill in the form and I will get back to you within 24 hours with a response and next steps.",
    sentEyebrow: "MESSAGE QUEUED",
    sentTitle: "Thanks — I'll be in touch.",
    sentBody: "Your note is ready for Ayush. Expect a thoughtful reply within 24 hours.",
  },

  terminal: {
    banner: "Ayush OS Terminal [Version 1.0.0]",
    about: "Ayush Maurya — full-stack & desktop developer. I ship fast, focused software.",
    skills: "C++ · C# · TypeScript · React · Next.js · WinUI 3 · Docker · Linux",
  },

  ideas: {
    defaultText:
      "Build software that feels instant.\n\nKeep the interface quieter than the problem.\n\nShip the smallest useful version, then listen.\n\nExplore: local-first AI workflows.",
  },

  recycleBin: {
    title: "The Recycle Bin is empty.",
    subtitle: "Nothing to restore. Nothing to clean up.",
    footnote: "Restore is disabled, on purpose.",
  },

  simpleView: {
    roleEyebrow: "FULL-STACK & DESKTOP DEVELOPER",
    heroTitlePrefix: "Software with less noise",
    heroTitleAccent: "more intent.",
    heroSubtitle: "I design and ship fast web products, native Windows experiences, and useful AI systems.",
    aboutHeading: "I make complex systems feel straightforward.",
    aboutBody:
      "I'm Ayush Maurya, a developer studying Computer Science with AI & ML. I build across the stack, from C++ and native Windows interfaces to modern React products.",
    skills: ["C++", "C#", "TypeScript", "React", "Next.js", "WinUI 3", "Docker", "Linux"] as const,
    contactEyebrow: "HAVE A PROJECT IN MIND?",
    contactHeading: "Let's build something useful.",
    footerTagline: "Designed and built with intent.",
  },
} as const;
