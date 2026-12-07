import { useEffect, useState } from "react";
import { getAdminAnalytics, getAdminOverview, UnauthorizedError } from "../../services/adminApi";
import { getCached, setCached } from "../cache";
import type { AdminAnalytics, AdminOverview } from "../types";
import { AdminIcon } from "./AdminIcons";

interface OverviewTabProps {
  onNavigate: (tab: "projects" | "products" | "messages" | "settings") => void;
  onUnauthorized: () => void;
}

export function OverviewTab({ onNavigate, onUnauthorized }: OverviewTabProps) {
  const [overview, setOverview] = useState<AdminOverview | null>(() => getCached<AdminOverview>("overview"));
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(() => getCached<AdminAnalytics>("analytics"));
  const [activeBarIdx, setActiveBarIdx] = useState<number>(6);
  const [loading, setLoading] = useState<boolean>(() => !getCached("overview") || !getCached("analytics"));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cachedOv = getCached<AdminOverview>("overview");
    const cachedAn = getCached<AdminAnalytics>("analytics");
    if (cachedOv && cachedAn) {
      setOverview(cachedOv);
      setAnalytics(cachedAn);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([getAdminOverview(), getAdminAnalytics()])
      .then(([ov, an]) => {
        if (cancelled) return;
        setCached("overview", ov);
        setCached("analytics", an);
        setOverview(ov);
        setAnalytics(an);
        const latestSeries = an.dailySeries.slice(-8);
        if (latestSeries.length > 0) {
          const maxIdx = latestSeries.reduce(
            (best, item, idx, arr) => (item.views >= (arr[best]?.views ?? 0) ? idx : best),
            latestSeries.length - 1,
          );
          setActiveBarIdx(maxIdx);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load overview");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [onUnauthorized]);

  if (error) {
    return (
      <div className="rounded-[var(--r-md,20px)] border border-[#fecdca] bg-[#fef3f2] p-5 text-sm font-medium text-[#b42318]">
        {error}
      </div>
    );
  }

  if (loading && !overview) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-5 rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] min-h-[160px] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className="admin-skeleton h-3.5 w-24" />
                <div className="admin-skeleton h-8 w-8 rounded-full!" />
              </div>
              <div className="admin-skeleton h-8 w-16 my-2" />
              <div className="flex items-center gap-2">
                <div className="admin-skeleton h-4 w-12" />
                <div className="admin-skeleton h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 p-6 rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="admin-skeleton h-4 w-32" />
                <div className="admin-skeleton h-3 w-48" />
              </div>
              <div className="admin-skeleton h-6 w-24 rounded-full!" />
            </div>
            <div className="flex items-end justify-between gap-3 h-40 pt-4">
              {[45, 72, 58, 90, 64, 80, 52].map((h, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="admin-skeleton w-full max-w-[44px] rounded-full!" style={{ height: `${h}%` }} />
                  <div className="admin-skeleton h-3 w-4" />
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 p-6 rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] flex flex-col justify-between">
            <div className="space-y-2">
              <div className="admin-skeleton h-4 w-32" />
              <div className="admin-skeleton h-3 w-44" />
            </div>
            <div className="admin-skeleton h-32 w-56 mx-auto my-4 rounded-t-full!" />
            <div className="flex justify-center gap-4 pt-3 border-t border-[var(--hair,#e3e7e4)]">
              <div className="admin-skeleton h-3 w-20" />
              <div className="admin-skeleton h-3 w-20" />
              <div className="admin-skeleton h-3 w-16" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!overview) return null;

  const statCards = [
    {
      title: "Published Projects",
      value: overview.publishedProjects,
      tab: "projects" as const,
      badge: "Live",
      sub: "Visible on portfolio",
      isHero: true,
    },
    {
      title: "Draft Projects",
      value: overview.draftProjects,
      tab: "projects" as const,
      badge: `${overview.draftProjects} queued`,
      sub: "In progress",
      isHero: false,
    },
    {
      title: "Total Products",
      value: overview.totalProducts,
      tab: "products" as const,
      badge: "Shipped",
      sub: "Active product cards",
      isHero: false,
    },
    {
      title: "Unread Messages",
      value: overview.unreadMessages,
      tab: "messages" as const,
      badge: `${overview.totalMessages} total`,
      sub: "Contact inbox",
      isHero: false,
    },
  ];

  // 8-day pill bar chart math
  const series = (analytics?.dailySeries ?? []).slice(-8);
  const maxViews = Math.max(1, ...series.map((d) => d.views));
  const safeIdx = Math.min(activeBarIdx, Math.max(0, series.length - 1));
  const activeDay = series[safeIdx];

  // Semicircle gauge math (Published vs Drafts vs Products)
  const totalItems = Math.max(1, overview.publishedProjects + overview.draftProjects + overview.totalProducts);
  const pubPct = Math.round((overview.publishedProjects / totalItems) * 100);
  const prodPct = Math.round((overview.totalProducts / totalItems) * 100);
  const draftPct = Math.max(0, 100 - pubPct - prodPct);

  return (
    <div className="flex flex-col gap-5">
      {/* Row 1: 4 Fernly StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {statCards.map((card) => (
          <article
            key={card.title}
            className={`flex flex-col justify-between p-5 rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md min-h-[160px] ${
              card.isHero
                ? "bg-gradient-to-br from-white to-[var(--panel,#f5f6f5)]"
                : "bg-[var(--card,#fdfdfc)]"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[var(--muted,#646d67)]">{card.title}</h2>
              <button
                type="button"
                onClick={() => onNavigate(card.tab)}
                aria-label={`Open ${card.title}`}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] hover:bg-black/5 transition-colors cursor-pointer"
              >
                <AdminIcon name="out" className="w-4 h-4" />
              </button>
            </div>

            <p className="admin-tabular text-3xl font-extrabold text-[var(--ink,#131a15)] tracking-tight my-2">
              {card.value}
            </p>

            <div className="text-[11px] text-[var(--muted,#646d67)] flex items-center gap-1.5 font-medium">
              <span className="inline-flex items-center gap-0.5 font-bold text-[var(--g-700,#1d7347)] bg-[var(--g-100,#e3f2e9)] px-2 py-0.5 rounded-md">
                {card.badge}
              </span>
              <span>{card.sub}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Row 2: Fernly Pill Bar Chart + Semicircle Progress Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Visitor Traffic 7-Day Pill Bar Chart */}
        <section className="lg:col-span-7 min-w-0 overflow-hidden p-5 sm:p-6 bg-[var(--card,#fdfdfc)] rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Visitor Analytics</h2>
              <p className="text-[11px] text-[var(--muted,#646d67)] font-medium">
                Last 8 days · {analytics?.totalViews ?? 0} views · {analytics?.uniqueVisitors ?? 0} unique visitors
              </p>
            </div>
            <span className="text-[11px] font-bold text-[var(--g-700,#1d7347)] bg-[var(--g-100,#e3f2e9)] px-2.5 py-1 rounded-full">
              Weekly Traffic
            </span>
          </div>

          {series.length === 0 ? (
            <p className="text-xs text-[var(--muted,#646d67)] py-16 text-center">
              No visitor traffic recorded in the last 7 days.
            </p>
          ) : (
            <div className="relative pt-9 pb-1">
              {activeDay && (
                <div
                  className={`admin-tabular absolute top-0 px-2.5 py-1 text-[11px] font-bold rounded-full bg-[var(--ink,#131a15)] text-white pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-sm whitespace-nowrap ${
                    safeIdx === 0
                      ? "translate-x-0"
                      : safeIdx === series.length - 1
                        ? "-translate-x-full"
                        : "-translate-x-1/2"
                  }`}
                  style={{
                    left:
                      safeIdx === 0
                        ? "0%"
                        : safeIdx === series.length - 1
                          ? "100%"
                          : `${((safeIdx + 0.5) / series.length) * 100}%`,
                  }}
                >
                  {activeDay.label}: {activeDay.views} views
                </div>
              )}

              <ol className="flex items-end justify-between gap-2 sm:gap-3.5 h-44">
                {series.map((item, idx) => {
                  const isActive = idx === safeIdx;
                  const pct = item.views === 0 ? 22 : Math.max(18, Math.round((item.views / maxViews) * 100));

                  let barBg = "bg-[var(--g-600,#27865a)]";
                  if (item.views === 0) {
                    barBg = "bg-[repeating-linear-gradient(45deg,#8d9a92_0,#8d9a92_2px,#e9ebe9_0,#e9ebe9_6px)] opacity-60";
                  } else if (pct >= 85) {
                    barBg = "bg-[var(--g-950,#0d3a23)]";
                  } else if (pct >= 65) {
                    barBg = "bg-[var(--g-700,#1d7347)]";
                  } else if (pct <= 35) {
                    barBg = "bg-[var(--g-400,#5dbd8b)]";
                  }

                  return (
                    <li key={item.date} className="flex-1 min-w-0 flex flex-col items-center gap-2 h-full">
                      <div className="flex-1 w-full flex items-end justify-center min-h-0">
                        <button
                          type="button"
                          onPointerEnter={() => setActiveBarIdx(idx)}
                          onFocus={() => setActiveBarIdx(idx)}
                          onClick={() => setActiveBarIdx(idx)}
                          aria-label={`${item.label}, ${item.views} views`}
                          className={`w-full max-w-[46px] rounded-full transition-all duration-300 cursor-pointer relative flex items-end overflow-hidden ${
                            isActive ? "ring-2 ring-[var(--ink,#131a15)] ring-offset-2" : "hover:opacity-90"
                          }`}
                          style={{ height: `${pct}%` }}
                        >
                          <span className={`w-full h-full rounded-full ${barBg}`} />
                        </button>
                      </div>
                      <span className="text-[11px] font-bold text-[var(--muted,#646d67)] select-none shrink-0">
                        {item.day}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </section>

        {/* Fernly Semicircle Progress Gauge */}
        <section className="lg:col-span-5 p-5 sm:p-6 bg-[var(--card,#fdfdfc)] rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Portfolio Progress</h2>
            <p className="text-[11px] text-[var(--muted,#646d67)] font-medium">
              Published items vs. drafts &amp; products
            </p>
          </div>

          <div className="relative flex flex-col items-center justify-center my-2">
            <svg viewBox="0 0 260 142" className="w-full max-w-[230px] overflow-visible" aria-hidden="true">
              <defs>
                <pattern id="fernly-gauge-hatch" patternUnits="userSpaceOnUse" width="8" height="8">
                  <rect width="8" height="8" fill="var(--card,#fdfdfc)" />
                  <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" stroke="#8d9a92" strokeWidth="1.5" />
                </pattern>
              </defs>

              <path
                d="M32 120a98 98 0 0 1 196 0"
                fill="none"
                stroke="var(--panel,#f5f6f5)"
                strokeWidth="18"
                strokeLinecap="round"
              />

              <path
                d="M32 120a98 98 0 0 1 196 0"
                fill="none"
                stroke="url(#fernly-gauge-hatch)"
                strokeWidth="18"
                pathLength="100"
                strokeDasharray={`${draftPct} 100`}
                strokeDashoffset={-(pubPct + prodPct)}
              />

              <path
                d="M32 120a98 98 0 0 1 196 0"
                fill="none"
                stroke="#e8a317"
                strokeWidth="18"
                pathLength="100"
                strokeDasharray={`${prodPct} 100`}
                strokeDashoffset={-pubPct}
              />

              <path
                d="M32 120a98 98 0 0 1 196 0"
                fill="none"
                stroke="var(--g-600,#27865a)"
                strokeWidth="18"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${pubPct} 100`}
                strokeDashoffset="0"
              />
            </svg>

            <div className="absolute bottom-2 flex flex-col items-center text-center">
              <span className="admin-tabular text-3xl font-extrabold text-[var(--ink,#131a15)] tracking-tight">
                {pubPct}%
              </span>
              <span className="text-xs font-semibold text-[var(--muted,#646d67)]">Published Projects</span>
            </div>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[var(--muted,#646d67)] pt-3 border-t border-[var(--hair,#e3e7e4)]">
            <li className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--g-600,#27865a)]" aria-hidden="true" />
              <span>Published ({overview.publishedProjects})</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e8a317]" aria-hidden="true" />
              <span>Products ({overview.totalProducts})</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8d9a92]" aria-hidden="true" />
              <span>Drafts ({overview.draftProjects})</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
