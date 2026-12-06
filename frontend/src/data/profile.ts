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
    email: "aayush.avm@gmail.com",
    eyebrow: "FULL STACK DEVELOPER · INDIA",
    osFirstWord: "Ayush",
    osSecondWord: "OS.",
    stickyNoteLabel: "AYUSH'S NOTE",
  },

  welcome: {
    lead: "I build web applications and software that solve real problems. I enjoy taking ideas from a rough concept to something people can actually use.",
    body: "Welcome to my digital workspace. Explore my background, technical skills, experience, and the things I'm currently learning — all through a desktop-inspired interface.",
    primaryCta: "See my work",
    secondaryCta: "Start a project",
  },

  about: {
    eyebrow: "ABOUT ME",
    headlineLines: ["I like building things.", "And making them work."] as const,
    bio: "I'm Ayush Maurya, a Computer Science student specializing in Artificial Intelligence and Machine Learning at the Centre for Advanced Studies, Lucknow. I'm a hands-on full-stack developer who enjoys working across the stack, understanding how systems work, and taking ownership of what I build. Beyond coding, I enjoy problem-solving, hackathons, and building a stronger developer community.",
    skillGroups: [
      ["Languages", "JavaScript", "Python", "PHP"],
      ["Web", "React.js", "Next.js", "Node.js", "Express.js", "Tailwind CSS"],
      ["Systems", "PostgreSQL", "MySQL", "MongoDB", "Git & GitHub", "Docker"],
    ] as const,
    timeline: [
      {
        title: "2024–Present · B.Tech CSE (AI & ML)",
        description: "Pursuing Computer Science and Engineering at the Centre for Advanced Studies, Lucknow, with expected graduation in 2029.",
      },
      {
        title: "2026–Present · Full Stack Developer Intern",
        description: "Working at SolveEase Technologies, Delhi, contributing to production software development and handling end-to-end responsibilities.",
      },
      {
        title: "2026–Present · President, CASCADE",
        description: "Leading CAS's technical club, encouraging student participation in technology, coding, hackathons, and developer communities.",
      },
      {
        title: "2026 · NIT Delhi Ideathon Winner",
        description: "Won the NIT Delhi Ideathon, strengthening my interest in practical problem-solving and collaborative innovation.",
      },
    ] as const,
  },

  contact: {
    subject: "Tell me what you're building...",
    intro: "Have an interesting idea, opportunity, or technical challenge? Let's talk. I usually aim to respond within 24–48 hours.",
    sentEyebrow: "MESSAGE SENT",
    sentTitle: "Thanks — I'll be in touch.",
    sentBody: "Thanks for reaching out! Your message has been received, and I'll get back to you within 24–48 hours.",
  },

  terminal: {
    banner: "Ayush OS Terminal [Version 1.0.0]",
    about: "Ayush Maurya — Full Stack Developer | CSE (AI & ML) | Building, learning, and solving problems.",
    skills: "JavaScript · Python · PHP · Java · React.js · Next.js · Node.js · Express.js · PostgreSQL · Docker",
  },

  ideas: {
    defaultText:
      "Build software that solves actual problems, not just looks impressive.\n\nUnderstand the system before optimising the code.\n\nTake ownership. Build end-to-end. Keep learning.\n\nCurrently exploring AI, better software architecture, and developer tooling.",
  },

  recycleBin: {
    title: "The Recycle Bin is empty.",
    subtitle: "Nothing to restore. Nothing to clean up.",
    footnote: "Restore is disabled, on purpose.",
  },

  simpleView: {
    roleEyebrow: "FULL STACK DEVELOPER · CSE (AI & ML)",
    heroTitlePrefix: "I build",
    heroTitleAccent: "software that works.",
    heroSubtitle: "Full-stack developer focused on building useful software, learning continuously, and solving problems through technology.",
    aboutHeading: "A developer who learns by building.",
    aboutBody:
      "I'm a B.Tech CSE (AI & ML) student and Full Stack Developer from India. I enjoy building practical software, exploring new technologies, and understanding problems beyond just writing code. I believe the best way to learn something is to build with it.",
    skills: ["JavaScript", "Python", "React.js", "Next.js", "Node.js", "Express.js", "PostgreSQL", "Docker"] as const,
    contactEyebrow: "HAVE A PROJECT IN MIND?",
    contactHeading: "Let's build something useful.",
    footerTagline: "Built with curiosity. Driven by problem-solving.",
  },
} as const;
