import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { loginAdmin } from "../../services/adminApi";
import { AdminIcon } from "./AdminIcons";

export function LoginView({ onSuccess }: { onSuccess: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      const res = await loginAdmin(email, password);
      onSuccess(res.email);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell min-h-screen flex items-center justify-center p-4 bg-[var(--page,#e9ebe9)]">
      <div className="w-full max-w-[400px] space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-[var(--r-lg,26px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-7 sm:p-8 shadow-sm space-y-6"
        >
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold tracking-tight text-[var(--ink,#131a15)]">
              Welcome back
            </h1>
            <p className="text-xs font-medium text-[var(--muted,#646d67)]">
              Sign in to manage your portfolio and inbox.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ayushmaurya.dev"
                required
                autoComplete="email"
                className="admin-input py-2.5!"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  autoComplete="current-password"
                  className="admin-input py-2.5! pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] transition cursor-pointer"
                >
                  <AdminIcon name={showPassword ? "eyeOff" : "eye"} className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="admin-btn-primary w-full rounded-full px-4 py-3 text-sm font-semibold transition disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
