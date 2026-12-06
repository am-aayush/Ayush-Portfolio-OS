import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAdminSettings, UnauthorizedError, updateAdminSettings } from "../../services/adminApi";
import { getCached, setCached } from "../cache";
import type { AdminSiteSettings } from "../types";
import { AdminIcon } from "./AdminIcons";

export function SettingsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [form, setForm] = useState<AdminSiteSettings | null>(() => getCached<AdminSiteSettings>("settings"));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const cached = getCached<AdminSiteSettings>("settings");
    if (cached) {
      setForm(cached);
      return;
    }
    getAdminSettings()
      .then((data) => {
        setCached("settings", data);
        setForm(data);
      })
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else toast.error(err instanceof Error ? err.message : "Failed to load settings");
      });
  }, [onUnauthorized]);

  const handleToggleOpenToWork = async () => {
    if (!form || toggling || saving) return;

    const previous = form;
    const updatedPayload: AdminSiteSettings = { ...form, openToWork: !form.openToWork };

    setForm(updatedPayload);
    setToggling(true);
    try {
      const saved = await updateAdminSettings(updatedPayload);
      setCached("settings", saved);
      setForm(saved);
      toast.success(saved.openToWork ? '"Open to work" enabled' : '"Open to work" hidden');
    } catch (err) {
      setForm(previous);
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to update availability");
    } finally {
      setToggling(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || saving) return;

    setSaving(true);
    try {
      const updated = await updateAdminSettings(form);
      setCached("settings", updated);
      setForm(updated);
      toast.success("Settings saved");
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="admin-skeleton h-4 w-48" />
              <div className="admin-skeleton h-3 w-64" />
            </div>
            <div className="admin-skeleton h-6 w-11 rounded-full!" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--hair,#e3e7e4)]">
            <div className="admin-skeleton h-9 w-full" />
            <div className="admin-skeleton h-9 w-full" />
          </div>
        </div>
        <div className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4">
          <div className="admin-skeleton h-4 w-40" />
          <div className="admin-skeleton h-20 w-full" />
          <div className="admin-skeleton h-9 w-full" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
      <section className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Show &ldquo;Open to work&rdquo; indicator</h2>
            <p className="text-xs text-[var(--muted,#646d67)] mt-0.5">
              Toggles the live availability pill in the public OS taskbar.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.openToWork}
            aria-label="Toggle Open to work indicator"
            disabled={toggling}
            onClick={() => void handleToggleOpenToWork()}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition disabled:opacity-50 ${
              form.openToWork
                ? "bg-[var(--g-600,#27865a)] border-[var(--g-600,#27865a)]"
                : "bg-[var(--panel,#f5f6f5)] border-[var(--hair,#e3e7e4)]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition ${
                form.openToWork ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--hair,#e3e7e4)]">
          <div className="space-y-1.5">
            <label htmlFor="settings-toast-title" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Toast Title
            </label>
            <input
              id="settings-toast-title"
              value={form.toastTitle}
              onChange={(e) => setForm({ ...form, toastTitle: e.target.value })}
              required
              className="admin-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-toast-subtitle" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Toast Subtitle
            </label>
            <input
              id="settings-toast-subtitle"
              value={form.toastSubtitle}
              onChange={(e) => setForm({ ...form, toastSubtitle: e.target.value })}
              required
              className="admin-input"
            />
          </div>
        </div>
      </section>

      <section className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4 shadow-2xs">
        <div>
          <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Desktop Content &amp; Resume</h2>
          <p className="text-xs text-[var(--muted,#646d67)] mt-0.5">
            Customize the desktop sticky note and external resume link.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-sticky-note" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
            Sticky Note Text
          </label>
          <textarea
            id="settings-sticky-note"
            value={form.stickyNoteText}
            onChange={(e) => setForm({ ...form, stickyNoteText: e.target.value })}
            rows={3}
            required
            className="admin-input"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-resume-url" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
            Resume URL (optional)
          </label>
          <input
            id="settings-resume-url"
            value={form.resumeUrl ?? ""}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value || null })}
            placeholder="https://..."
            className="admin-input"
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="admin-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition disabled:opacity-50 cursor-pointer shadow-xs"
        >
          <AdminIcon name="save" className="w-4 h-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
