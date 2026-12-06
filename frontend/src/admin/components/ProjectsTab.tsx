import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  createAdminProject,
  deleteAdminProject,
  getAdminProjects,
  UnauthorizedError,
  updateAdminProject,
} from "../../services/adminApi";
import type { AdminProject, AdminProjectInput } from "../types";

const EMPTY_PROJECT: AdminProjectInput = {
  slug: "",
  title: "",
  category: "Web Apps",
  shortSummary: "",
  problem: "",
  architecture: "",
  techStack: ["TypeScript"],
  color: "coral",
  thumbnailUrl: null,
  githubUrl: null,
  liveUrl: null,
  isFeatured: false,
  isPublished: true,
  displayOrder: 0,
};

export function ProjectsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [items, setItems] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AdminProjectInput>(EMPTY_PROJECT);
  const [techInput, setTechInput] = useState("TypeScript");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getAdminProjects()
      .then(setItems)
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load projects");
      })
      .finally(() => setLoading(false));
  }, [onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT, displayOrder: items.length + 1 });
    setTechInput("TypeScript");
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: AdminProject) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug,
      title: item.title,
      category: item.category,
      shortSummary: item.shortSummary,
      problem: item.problem,
      architecture: item.architecture,
      techStack: item.techStack,
      color: item.color,
      thumbnailUrl: item.thumbnailUrl,
      githubUrl: item.githubUrl,
      liveUrl: item.liveUrl,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
      displayOrder: item.displayOrder,
    });
    setTechInput(item.techStack.join(", "));
    setError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const techStack = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: AdminProjectInput = {
      ...form,
      techStack,
      thumbnailUrl: form.thumbnailUrl?.trim() || null,
      githubUrl: form.githubUrl?.trim() || null,
      liveUrl: form.liveUrl?.trim() || null,
    };

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateAdminProject(editingId, payload);
      } else {
        await createAdminProject(payload);
      }
      setFormOpen(false);
      load();
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminProject(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to delete project");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Projects</h2>
          <p className="text-xs text-neutral-400">Manage case studies displayed in the Work window.</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-orange-600 hover:bg-orange-500 px-3 py-1.5 text-xs font-medium text-white"
        >
          + New Project
        </button>
      </div>

      {error && <p className="text-xs text-red-400 bg-red-950/50 border border-red-900/60 rounded-lg px-3 py-2">{error}</p>}

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{editingId ? "Edit Project" : "New Project"}</h3>
            <button type="button" onClick={() => setFormOpen(false)} className="text-xs text-neutral-400 hover:text-neutral-200">
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="slug (lowercase-with-hyphens)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="Category (e.g. Web Apps)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="Tech stack (comma-separated)"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <select
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value as AdminProjectInput["color"] })}
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            >
              <option value="coral">coral</option>
              <option value="cyan">cyan</option>
              <option value="violet">violet</option>
              <option value="amber">amber</option>
              <option value="rose">rose</option>
              <option value="blue">blue</option>
            </select>
            <input
              type="number"
              placeholder="Display order"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="GitHub URL (optional)"
              value={form.githubUrl ?? ""}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="Live URL (optional)"
              value={form.liveUrl ?? ""}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
          </div>
          <textarea
            placeholder="Short summary"
            value={form.shortSummary}
            onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
            required
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
          />
          <textarea
            placeholder="Problem statement"
            value={form.problem}
            onChange={(e) => setForm({ ...form, problem: e.target.value })}
            required
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
          />
          <textarea
            placeholder="Architecture"
            value={form.architecture}
            onChange={(e) => setForm({ ...form, architecture: e.target.value })}
            required
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-5 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured
            </label>
            <button
              type="submit"
              disabled={saving}
              className="ml-auto rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-1.5 font-medium text-white"
            >
              {saving ? "Saving..." : "Save Project"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-neutral-400">Loading projects...</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-[11px] rounded bg-neutral-800 px-2 py-0.5 text-neutral-300">
                    {item.category}
                  </span>
                  {!item.isPublished && (
                    <span className="text-[11px] rounded bg-amber-950 px-2 py-0.5 text-amber-300">Draft</span>
                  )}
                  {item.isFeatured && (
                    <span className="text-[11px] rounded bg-orange-950 px-2 py-0.5 text-orange-300">Featured</span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">{item.shortSummary}</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => openEdit(item)}
                  className="rounded-md border border-neutral-700 px-2.5 py-1 hover:bg-neutral-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => void handleDelete(item.id)}
                  className="rounded-md border border-red-900/60 text-red-400 px-2.5 py-1 hover:bg-red-950/60"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
