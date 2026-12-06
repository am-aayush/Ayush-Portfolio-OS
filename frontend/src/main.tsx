import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

const AdminApp = lazy(() => import("./admin/AdminApp"));

const isAdminRoute =
  window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isAdminRoute ? (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-300 text-sm">
            Loading Admin Panel...
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
);
