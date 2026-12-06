import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getAdminSettings,
  UnauthorizedError,
  updateAdminSettings,
  uploadAdminResume,
} from "../../services/adminApi";
import { getCached, setCached } from "../cache";
import type { AdminSiteSettings } from "../types";
import { AdminIcon } from "./AdminIcons";
import { ConfirmDialog } from "./Modal";

export function SettingsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [form, setForm] = useState<AdminSiteSettings | null>(() => getCached<AdminSiteSettings>("settings"));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [confirmDeleteResume, setConfirmDeleteResume] = useState(false);
  const [deletingResume, setDeletingResume] = useState(false);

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

  const handleResumeSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Resume must be a PDF file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Resume PDF must be 10 MB or smaller.");
      return;
    }

    setUploadingResume(true);
    try {
      const res = await uploadAdminResume(file);
      setCached("settings", res.settings);
      setForm(res.settings);
      toast.success("Resume uploaded");
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to upload resume");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!form || deletingResume) return;
    setDeletingResume(true);
    try {
      const updated = await updateAdminSettings({ ...form, resumeUrl: null });
      setCached("settings", updated);
      setForm(updated);
      setConfirmDeleteResume(false);
      toast.success("Resume deleted from cloud");
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to delete resume");
    } finally {
      setDeletingResume(false);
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
    <>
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
            <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Desktop Sticky Note</h2>
            <p className="text-xs text-[var(--muted,#646d67)] mt-0.5">
              Customize the sticky note displayed on the desktop wallpaper.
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
        </section>

        <section className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink,#131a15)]">Resume (PDF)</h2>
              <p className="text-xs text-[var(--muted,#646d67)] mt-0.5">
                Stored in S3. Re-uploading automatically replaces and removes the previous file.
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                form.resumeUrl
                  ? "bg-[var(--g-100,#e3f2e9)] text-[var(--g-700,#1d7347)]"
                  : "bg-[var(--panel,#f5f6f5)] text-[var(--muted,#646d67)]"
              }`}
            >
              {form.resumeUrl ? "Uploaded" : "Not uploaded"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="settings-resume-file"
              className="inline-flex items-center gap-2 rounded-full border border-dashed border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)] px-4 py-2 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition cursor-pointer"
            >
              <AdminIcon name="plus" className="w-3.5 h-3.5" />
              {uploadingResume ? "Uploading PDF..." : form.resumeUrl ? "Replace Resume PDF" : "Upload Resume PDF"}
            </label>
            <input
              id="settings-resume-file"
              type="file"
              accept="application/pdf"
              onChange={handleResumeSelect}
              disabled={uploadingResume}
              className="sr-only"
            />

            {form.resumeUrl && (
              <>
                <a
                  href={form.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-2 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition"
                >
                  View Resume
                  <AdminIcon name="out" className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteResume(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-2 text-xs font-semibold text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer"
                >
                  <AdminIcon name="trash" className="w-3.5 h-3.5" />
                  Delete Resume
                </button>
              </>
            )}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingResume}
            className="admin-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition disabled:opacity-50 cursor-pointer shadow-xs"
          >
            <AdminIcon name="save" className="w-4 h-4" />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmDeleteResume}
        onClose={() => setConfirmDeleteResume(false)}
        onConfirm={handleDeleteResume}
        title="Delete Resume"
        description="Are you sure you want to delete your uploaded resume? It will be removed from S3 storage and hidden from your portfolio."
        loading={deletingResume}
      />
    </>
  );
}
