import { useCallback, useEffect, useState } from "react";
import { getAdminMe, logoutAdmin } from "../services/adminApi";
import { LoginView } from "./components/LoginView";
import { MessagesTab } from "./components/MessagesTab";
import { OverviewTab } from "./components/OverviewTab";
import { ProductsTab } from "./components/ProductsTab";
import { ProjectsTab } from "./components/ProjectsTab";
import { SettingsTab } from "./components/SettingsTab";

type AdminTab = "overview" | "projects" | "products" | "messages" | "settings";

export default function AdminApp() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const redirectToLogin = useCallback(() => {
    setAdminEmail(null);
    if (window.location.pathname !== "/admin/login") {
      window.history.replaceState(null, "", "/admin/login");
    }
  }, []);

  useEffect(() => {
    getAdminMe()
      .then((res) => {
        setAdminEmail(res.email);
        if (window.location.pathname === "/admin/login") {
          window.history.replaceState(null, "", "/admin");
        }
      })
      .catch(() => {
        redirectToLogin();
      })
      .finally(() => setCheckingAuth(false));
  }, [redirectToLogin]);

  const handleLoginSuccess = (email: string) => {
    setAdminEmail(email);
    window.history.replaceState(null, "", "/admin");
  };

  const handleLogout = async () => {
    await logoutAdmin().catch(() => {});
    redirectToLogin();
  };

  if (checkingAuth) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-950 text-neutral-300 text-sm">
        Checking session...
      </div>
    );
  }

  if (!adminEmail) {
    return <LoginView onSuccess={handleLoginSuccess} />;
  }

  const navItems: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "projects", label: "Projects" },
    { id: "products", label: "Products" },
    { id: "messages", label: "Inbox" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="h-screen overflow-y-auto bg-neutral-950 text-neutral-100 flex flex-col">
      <header className="border-b border-neutral-800 px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-7 w-7 rounded-lg bg-orange-600 text-white text-xs font-bold flex items-center justify-center">
            AM
          </span>
          <div>
            <h1 className="text-sm font-semibold leading-tight">Ayush OS Admin</h1>
            <p className="text-[11px] text-neutral-400">{adminEmail}</p>
          </div>
        </div>
        <button
          onClick={() => void handleLogout()}
          className="rounded-lg border border-neutral-700 hover:bg-neutral-800 px-3 py-1.5 text-xs font-medium"
        >
          Logout
        </button>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        <nav className="md:w-52 border-b md:border-b-0 md:border-r border-neutral-800 p-3 flex md:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`text-left rounded-lg px-3 py-2 text-xs font-medium transition ${
                activeTab === item.id
                  ? "bg-orange-600/15 text-orange-400 border border-orange-500/30"
                  : "text-neutral-300 hover:bg-neutral-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="flex-1 p-6 max-w-5xl">
          {activeTab === "overview" && <OverviewTab onNavigate={setActiveTab} onUnauthorized={redirectToLogin} />}
          {activeTab === "projects" && <ProjectsTab onUnauthorized={redirectToLogin} />}
          {activeTab === "products" && <ProductsTab onUnauthorized={redirectToLogin} />}
          {activeTab === "messages" && <MessagesTab onUnauthorized={redirectToLogin} />}
          {activeTab === "settings" && <SettingsTab onUnauthorized={redirectToLogin} />}
        </main>
      </div>
    </div>
  );
}
