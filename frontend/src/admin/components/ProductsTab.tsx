import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  UnauthorizedError,
  updateAdminProduct,
} from "../../services/adminApi";
import type { AdminProduct, AdminProductInput } from "../types";

const EMPTY_PRODUCT: AdminProductInput = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  iconKey: "PR",
  techBadges: ["TypeScript"],
  githubUrl: null,
  liveUrl: null,
  ctaLabel: "Live Demo",
  isPublished: true,
  displayOrder: 0,
};

export function ProductsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [items, setItems] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AdminProductInput>(EMPTY_PRODUCT);
  const [badgesInput, setBadgesInput] = useState("TypeScript");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getAdminProducts()
      .then(setItems)
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load products");
      })
      .finally(() => setLoading(false));
  }, [onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT, displayOrder: items.length + 1 });
    setBadgesInput("TypeScript");
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (item: AdminProduct) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug,
      name: item.name,
      tagline: item.tagline,
      description: item.description,
      iconKey: item.iconKey,
      techBadges: item.techBadges,
      githubUrl: item.githubUrl,
      liveUrl: item.liveUrl,
      ctaLabel: item.ctaLabel,
      isPublished: item.isPublished,
      displayOrder: item.displayOrder,
    });
    setBadgesInput(item.techBadges.join(", "));
    setError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const techBadges = badgesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: AdminProductInput = {
      ...form,
      techBadges,
      githubUrl: form.githubUrl?.trim() || null,
      liveUrl: form.liveUrl?.trim() || null,
    };

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
      } else {
        await createAdminProduct(payload);
      }
      setFormOpen(false);
      load();
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminProduct(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to delete product");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Products</h2>
          <p className="text-xs text-neutral-400">Manage shipped products displayed in the Products window.</p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-lg bg-orange-600 hover:bg-orange-500 px-3 py-1.5 text-xs font-medium text-white"
        >
          + New Product
        </button>
      </div>

      {error && <p className="text-xs text-red-400 bg-red-950/50 border border-red-900/60 rounded-lg px-3 py-2">{error}</p>}

      {formOpen && (
        <form onSubmit={handleSave} className="rounded-xl border border-neutral-800 bg-neutral-900/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{editingId ? "Edit Product" : "New Product"}</h3>
            <button type="button" onClick={() => setFormOpen(false)} className="text-xs text-neutral-400 hover:text-neutral-200">
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              placeholder="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="Icon key (e.g. DL)"
              value={form.iconKey}
              onChange={(e) => setForm({ ...form, iconKey: e.target.value })}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="Tech badges (comma-separated)"
              value={badgesInput}
              onChange={(e) => setBadgesInput(e.target.value)}
              required
              className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2"
            />
            <input
              placeholder="CTA label"
              value={form.ctaLabel}
              onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
              required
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
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published
            </label>
            <input
              type="number"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
              className="w-24 rounded-lg border border-neutral-700 bg-neutral-950 px-2 py-1"
            />
            <button
              type="submit"
              disabled={saving}
              className="ml-auto rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-50 px-4 py-1.5 font-medium text-white"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-neutral-400">Loading products...</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono rounded bg-neutral-800 px-1.5 py-0.5">{item.iconKey}</span>
                  <span className="text-sm font-medium">{item.name}</span>
                  {!item.isPublished && (
                    <span className="text-[11px] rounded bg-amber-950 px-2 py-0.5 text-amber-300">Hidden</span>
                  )}
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">{item.description}</p>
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
