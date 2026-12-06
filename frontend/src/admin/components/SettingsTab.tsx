import { FormEvent, useEffect, useState } from "react";
import { getAdminSettings, UnauthorizedError, updateAdminSettings } from "../../services/adminApi";
import type { AdminSiteSettings } from "../types";

export function SettingsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [form, setForm] = useState<AdminSiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminSettings()
      .then(setForm)
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load settings");
      });
  }, [onUnauthorized]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || saving) return;

    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const updated = await updateAdminSettings(form);
      setForm(updated);
      setSavedMsg("Settings saved.");
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <p className="text-sm text-neutral-400">{error ?? "Loading settings..."}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Site Settings</h2>
        <p className="text-xs text-neutral-400">Control availability badge, sticky note, toast, and resume link.</p>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.openToWork}
          onChange={(e) => setForm({ ...form, openToWork: e.target.checked })}
        />
        Show &ldquo;Open to work&rdquo; indicator in taskbar
      </label>

      <div className="space-y-1">
        <label className="block text-xs text-neutral-300">Sticky Note Text</label>
        <textarea
          value={form.stickyNoteText}
          onChange={(e) => setForm({ ...form, stickyNoteText: e.target.value })}
          rows={3}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs text-neutral-300">Toast Title</label>
        <input
          value={form.toastTitle}
          onChange={(e) => setForm({ ...form, toastTitle: e.target.value })}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs text-neutral-300">Toast Subtitle</label>
        <input
          value={form.toastSubtitle}
          onChange={(e) => setForm({ ...form, toastSubtitle: e.target.value })}
          required
          className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs text-neutral-300">Resume URL (https://...)</label>
        <input
          value={form.resumeUrl ?? ""}
          onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
          placeholder="https://example.com/resume.pdf"
          className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}
      {savedMsg && <p className="text-xs text-emerald-400">{savedMsg}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-2 text-xs font-medium text-white"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
