import { FormEvent, useState } from "react";
import { loginAdmin } from "../../services/adminApi";

export function LoginView({ onSuccess }: { onSuccess: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);
    try {
      const res = await loginAdmin(email, password);
      onSuccess(res.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen overflow-y-auto bg-neutral-950 text-neutral-100 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 shadow-2xl space-y-5"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">Ayush OS</p>
          <h1 className="text-xl font-semibold mt-1">Admin Sign In</h1>
          <p className="text-xs text-neutral-400 mt-1">Private workspace for portfolio &amp; inbox management.</p>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-neutral-300 mb-1">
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
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-neutral-300 mb-1">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-400 bg-red-950/50 border border-red-900/60 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
