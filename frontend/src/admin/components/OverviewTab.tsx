import { useEffect, useState } from "react";
import { getAdminOverview, UnauthorizedError } from "../../services/adminApi";
import type { AdminOverview } from "../types";

interface OverviewTabProps {
  onNavigate: (tab: "projects" | "products" | "messages" | "settings") => void;
  onUnauthorized: () => void;
}

export function OverviewTab({ onNavigate, onUnauthorized }: OverviewTabProps) {
  const [stats, setStats] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminOverview()
      .then(setStats)
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load overview");
      });
  }, [onUnauthorized]);

  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }

  if (!stats) {
    return <p className="text-sm text-neutral-400">Loading overview...</p>;
  }

  const cards = [
    { label: "Published Projects", value: stats.publishedProjects, tab: "projects" as const },
    { label: "Draft Projects", value: stats.draftProjects, tab: "projects" as const },
    { label: "Total Products", value: stats.totalProducts, tab: "products" as const },
    { label: "Unread Messages", value: stats.unreadMessages, tab: "messages" as const },
    { label: "Total Messages", value: stats.totalMessages, tab: "messages" as const },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Dashboard Overview</h2>
        <p className="text-xs text-neutral-400">Live counts from your portfolio database.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            className="text-left rounded-xl border border-neutral-800 bg-neutral-900/70 hover:border-neutral-700 p-4 transition"
          >
            <span className="text-xs text-neutral-400">{card.label}</span>
            <p className="text-2xl font-bold mt-1 text-neutral-100">{card.value}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
