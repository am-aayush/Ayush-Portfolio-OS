import type { ReactNode } from "react";

export function Glyph({ name, size = 18 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "trash") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5.5 7h13l-1.1 12.6a1.8 1.8 0 0 1-1.8 1.6H8.4a1.8 1.8 0 0 1-1.8-1.6L5.5 7Z" fill="#dce4ea" stroke="#7d8a96" strokeWidth="1.3" />
        <path d="M4.5 6.5h15" stroke="#64717d" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M9.5 6.5V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.7" stroke="#64717d" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9.8 11.2 12 9.4l2.2 1.8M14.3 14.5l-1.1 2.2h-2.4M9.7 14.5l1.1 2.2" stroke="#2f9e66" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === "mail") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="#eaf5ff" stroke="#1b74c7" strokeWidth="1.3" />
        <path d="m3.5 6.5 8.5 6.2 8.5-6.2" fill="#cde6ff" />
        <path d="m3.5 6.5 8.5 6.2 8.5-6.2" stroke="#1b74c7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m3.5 17.5 5.4-4.5M20.5 17.5l-5.4-4.5" stroke="#5da7ea" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "file") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 2.5h8.2L18.5 6.8V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5Z" fill="#ffffff" stroke="#7d8a96" strokeWidth="1.3" />
        <path d="M14 2.5v4.5h4.5" fill="#d9e7f5" stroke="#7d8a96" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M7.5 10.5h9M7.5 13.8h9M7.5 17.1h6" stroke="#2980d9" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "folder") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 6.2A1.7 1.7 0 0 1 4.7 4.5h4.8l1.9 2h7.9A1.7 1.7 0 0 1 21 8.2v9.6a1.7 1.7 0 0 1-1.7 1.7H4.7A1.7 1.7 0 0 1 3 17.8V6.2Z" fill="#f7c95c" stroke="#c98e1b" strokeWidth="1.2" />
        <path d="M3 9.2h18v8.6a1.7 1.7 0 0 1-1.7 1.7H4.7A1.7 1.7 0 0 1 3 17.8V9.2Z" fill="#ffd978" stroke="#c98e1b" strokeWidth="1.2" />
      </svg>
    );
  }

  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></>,
    box: <><path d="m4 7 8-4 8 4-8 4z" /><path d="M4 7v10l8 4 8-4V7M12 11v10" /></>,
    terminal: <><path d="m5 7 4 4-4 4M11 17h7" /></>,
    wifi: <><path d="M4 10a12 12 0 0 1 16 0M7 14a7.5 7.5 0 0 1 10 0M10.5 18a2.3 2.3 0 0 1 3 0" /><circle cx="12" cy="20" r=".5" fill="currentColor" /></>,
    volume: <><path d="M5 10h3l4-4v12l-4-4H5zM16 9a5 5 0 0 1 0 6M18.5 6.5a8.5 8.5 0 0 1 0 11" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    moon: <path d="M20 15.2A8 8 0 0 1 8.8 4 8 8 0 1 0 20 15.2Z" />,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    back: <><path d="M19 12H5M10 7l-5 5 5 5" /></>,
    external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v6H5V6h6" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
  };
  return <svg {...common} aria-hidden="true">{paths[name] ?? paths.grid}</svg>;
}
