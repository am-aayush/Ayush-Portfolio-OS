import { useCallback, useEffect, useRef, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { getAdminMe, getAdminOverview, logoutAdmin } from "../services/adminApi";
import "./admin.css";
import { clearAdminCache, getCached, setCached } from "./cache";
import { AdminIcon, type AdminIconName } from "./components/AdminIcons";
import { LoginView } from "./components/LoginView";
import { MessagesTab } from "./components/MessagesTab";
import { OverviewTab } from "./components/OverviewTab";
import { ProductsTab } from "./components/ProductsTab";
import { ProjectsTab } from "./components/ProjectsTab";
import { SettingsTab } from "./components/SettingsTab";

type AdminTab = "overview" | "projects" | "products" | "messages" | "settings";

const TAB_META: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: { title: "Dashboard", subtitle: "Everything your portfolio is shipping, in one calm place." },
  projects: { title: "Projects", subtitle: "Manage case studies, tech stacks, and featured order." },
  products: { title: "Products", subtitle: "Manage shipped tools, demos, and CTA badges." },
  messages: { title: "Inbox", subtitle: "Triage and reply to portfolio contact submissions." },
  settings: { title: "Settings", subtitle: "Control availability badge, sticky note, toast, and resume." },
};

export default function AdminApp() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const [railStyle, setRailStyle] = useState({ top: 0, height: 40, opacity: 0 });

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    document.title = "Ayush OS — Admin";
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  // Animate Fernly traveling rail to active nav button
  useEffect(() => {
    if (!navContainerRef.current) return;
    const activeBtn = navContainerRef.current.querySelector<HTMLElement>('button[data-active="true"]');
    if (activeBtn) {
      setRailStyle({
        top: activeBtn.offsetTop + (activeBtn.offsetHeight - 40) / 2,
        height: 40,
        opacity: 1,
      });
    }
  }, [activeTab, adminEmail]);

  const redirectToLogin = useCallback(() => {
    clearAdminCache();
    setAdminEmail(null);
    if (window.location.pathname !== "/admin/login") {
      window.history.replaceState(null, "", "/admin/login");
    }
  }, []);

  const refreshCounts = useCallback((force = false) => {
    const cached = !force ? getCached<{ unreadMessages: number }>("overview") : null;
    if (cached) {
      setUnreadCount(cached.unreadMessages);
      return;
    }
    getAdminOverview()
      .then((res) => {
        setCached("overview", res);
        setUnreadCount(res.unreadMessages);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    getAdminMe()
      .then((res) => {
        setAdminEmail(res.email);
        if (window.location.pathname === "/admin/login") {
          window.history.replaceState(null, "", "/admin");
        }
        refreshCounts();
      })
      .catch(() => {
        redirectToLogin();
      })
      .finally(() => setCheckingAuth(false));
  }, [redirectToLogin, refreshCounts]);

  const handleLoginSuccess = (email: string) => {
    setAdminEmail(email);
    window.history.replaceState(null, "", "/admin");
    toast.success("Signed in");
    refreshCounts();
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => {});
    toast.success("Signed out");
    redirectToLogin();
  };

  const menuItems: { id: AdminTab; label: string; icon: AdminIconName; badge?: number }[] = [
    { id: "overview", label: "Dashboard", icon: "dash" },
    { id: "projects", label: "Projects", icon: "projects" },
    { id: "products", label: "Products", icon: "products" },
    { id: "messages", label: "Inbox", icon: "mail", badge: unreadCount > 0 ? unreadCount : undefined },
  ];

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    const cachedOverview = getCached<{ unreadMessages: number }>("overview");
    if (cachedOverview) {
      setUnreadCount(cachedOverview.unreadMessages);
    }
  };

  const meta = TAB_META[activeTab];

  return (
    <div className="admin-shell min-h-screen bg-[var(--page,#e9ebe9)] text-[var(--ink,#131a15)]">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#131a15",
            color: "#fdfdfc",
            borderRadius: "9999px",
            fontSize: "12px",
            padding: "8px 16px",
          },
        }}
      />

      {checkingAuth ? (
        <div className="h-screen flex flex-col items-center justify-center gap-3 text-sm text-[var(--muted,#646d67)]">
          <div className="h-7 w-7 rounded-full border-2 border-[var(--g-600,#27865a)] border-t-transparent animate-spin" />
          <span>Checking session...</span>
        </div>
      ) : !adminEmail ? (
        <LoginView onSuccess={handleLoginSuccess} />
      ) : (
        <div className="min-h-screen flex flex-col lg:flex-row lg:gap-4 lg:p-3.5 max-w-[1600px] mx-auto">
          {mobileNavOpen && (
            <div
              className="fixed inset-0 z-30 bg-[#131a15]/30 lg:hidden"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Fernly Floating Sidebar */}
          <aside
            className={`fixed lg:sticky top-0 lg:top-3.5 left-0 z-40 w-64 h-[100dvh] lg:h-[calc(100dvh-28px)] bg-[var(--panel,#f5f6f5)] border-r lg:border border-[var(--hair,#e3e7e4)] lg:rounded-[var(--r-lg,26px)] flex flex-col justify-between py-6 px-4 overflow-y-auto transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            }`}
          >
            <div>
              <div className="flex items-center justify-between pb-6 px-3">
                <button
                  type="button"
                  onClick={() => selectTab("overview")}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <span className="text-xl font-extrabold tracking-tight text-[var(--ink,#131a15)]">Ayush OS</span>
                  <span className="rounded-full bg-[var(--g-100,#e3f2e9)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--g-700,#1d7347)]">
                    Admin
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="lg:hidden p-2 rounded-xl text-[var(--ink,#131a15)] hover:bg-black/5 cursor-pointer"
                  aria-label="Close menu"
                >
                  <AdminIcon name="close" className="w-5 h-5" />
                </button>
              </div>

              <div ref={navContainerRef} className="relative flex flex-col gap-6 pt-2">
                <span
                  className="absolute left-0 w-1 bg-[var(--g-600,#27865a)] rounded-r-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
                  style={{
                    top: `${railStyle.top}px`,
                    height: `${railStyle.height}px`,
                    opacity: railStyle.opacity,
                  }}
                  aria-hidden="true"
                />

                <div>
                  <p className="px-3 pb-2 text-[11px] font-bold tracking-wider uppercase text-[var(--faint,#6c756f)]">
                    Menu
                  </p>
                  <ul className="flex flex-col gap-1">
                    {menuItems.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            data-active={isActive ? "true" : "false"}
                            onClick={() => selectTab(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                              isActive
                                ? "text-[var(--ink,#131a15)] bg-black/[0.04]"
                                : "text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] hover:bg-black/[0.02]"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <AdminIcon name={item.icon} className="w-5 h-5" />
                              <span>{item.label}</span>
                            </span>
                            {item.badge !== undefined && (
                              <span className="admin-tabular px-2 py-0.5 text-xs font-bold rounded-full bg-[var(--card,#fdfdfc)] border border-[var(--hair,#e3e7e4)] text-[var(--ink,#131a15)]">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <p className="px-3 pb-2 text-[11px] font-bold tracking-wider uppercase text-[var(--faint,#6c756f)]">
                    General
                  </p>
                  <ul className="flex flex-col gap-1">
                    <li>
                      <button
                        type="button"
                        data-active={activeTab === "settings" ? "true" : "false"}
                        onClick={() => selectTab("settings")}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                          activeTab === "settings"
                            ? "text-[var(--ink,#131a15)] bg-black/[0.04]"
                            : "text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] hover:bg-black/[0.02]"
                        }`}
                      >
                        <AdminIcon name="gear" className="w-5 h-5" />
                        <span>Settings</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] hover:bg-black/[0.02] transition-all duration-200 cursor-pointer"
                      >
                        <AdminIcon name="logout" className="w-5 h-5" />
                        <span>Logout</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[var(--hair,#e3e7e4)] px-2">
              <p className="text-xs font-semibold text-[var(--ink,#131a15)] truncate">{adminEmail}</p>
              <p className="text-[11px] text-[var(--muted,#646d67)]">Administrator</p>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            {/* Fernly Floating Topbar */}
            <header className="sticky top-0 lg:top-3.5 z-30 flex items-center justify-between gap-3.5 px-5 py-3.5 bg-[var(--panel,#f5f6f5)] lg:rounded-[var(--r-lg,26px)] border-b lg:border border-[var(--hair,#e3e7e4)]">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  className="lg:hidden p-2 rounded-xl text-[var(--ink,#131a15)] hover:bg-black/5 cursor-pointer"
                  aria-label="Open menu"
                >
                  <AdminIcon name="menu" className="w-5 h-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="text-lg font-extrabold tracking-tight text-[var(--ink,#131a15)] truncate">
                    {meta.title}
                  </h1>
                  <p className="hidden sm:block text-xs font-medium text-[var(--muted,#646d67)] truncate">
                    {meta.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--card,#fdfdfc)] border border-[var(--hair,#e3e7e4)] px-3.5 py-2 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition"
                >
                  <span>Live Site</span>
                  <AdminIcon name="out" className="w-3.5 h-3.5" />
                </a>
                <span className="hidden sm:flex w-9 h-9 rounded-full bg-[var(--g-600,#27865a)] text-white text-xs font-bold items-center justify-center">
                  AM
                </span>
              </div>
            </header>

            <main className="flex-1 px-4 pb-8 lg:px-1">
              {activeTab === "overview" && (
                <OverviewTab onNavigate={selectTab} onUnauthorized={redirectToLogin} />
              )}
              {activeTab === "projects" && <ProjectsTab onUnauthorized={redirectToLogin} />}
              {activeTab === "products" && <ProductsTab onUnauthorized={redirectToLogin} />}
              {activeTab === "messages" && (
                <MessagesTab onUnauthorized={redirectToLogin} onUnreadChange={() => refreshCounts(true)} />
              )}
              {activeTab === "settings" && <SettingsTab onUnauthorized={redirectToLogin} />}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
