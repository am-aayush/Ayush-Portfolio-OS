import { ChangeEvent, FormEvent, KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  UnauthorizedError,
  updateAdminProduct,
  uploadAdminProjectImage,
} from "../../services/adminApi";
import { getCached, invalidateCachePrefix, setCached } from "../cache";
import type { AdminProduct, AdminProductInput } from "../types";
import { slugify } from "../utils";
import { AdminIcon } from "./AdminIcons";
import { ConfirmDialog, Modal } from "./Modal";

const EMPTY_PRODUCT: AdminProductInput = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  iconKey: "PR",
  thumbnailUrl: null,
  techBadges: ["TypeScript"],
  githubUrl: null,
  liveUrl: null,
  ctaLabel: "Live Demo",
  isPublished: true,
  displayOrder: 0,
};

export function ProductsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [items, setItems] = useState<AdminProduct[]>(() => getCached<AdminProduct[]>("products") ?? []);
  const [loading, setLoading] = useState<boolean>(() => !getCached("products"));
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AdminProductInput>(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);

  const [badgeQuery, setBadgeQuery] = useState("");
  const [badgeOpen, setBadgeOpen] = useState(false);
  const badgeBoxRef = useRef<HTMLDivElement>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    (force = false) => {
      if (!force) {
        const cached = getCached<AdminProduct[]>("products");
        if (cached) {
          setItems(cached);
          setLoading(false);
          return;
        }
      }
      setLoading(true);
      getAdminProducts()
        .then((data) => {
          setCached("products", data);
          setItems(data);
        })
        .catch((err) => {
          if (err instanceof UnauthorizedError) onUnauthorized();
          else toast.error(err instanceof Error ? err.message : "Failed to load products");
        })
        .finally(() => setLoading(false));
    },
    [onUnauthorized],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (badgeBoxRef.current && target && !badgeBoxRef.current.contains(target)) {
        setBadgeOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const existingBadges = useMemo(() => {
    const set = new Set<string>();
    for (const p of items) {
      for (const b of p.techBadges) {
        if (b.trim()) set.add(b.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredBadgeSuggestions = useMemo(() => {
    const q = badgeQuery.trim().toLowerCase();
    const matches = q ? existingBadges.filter((b) => b.toLowerCase().includes(q)) : existingBadges;
    return matches.slice(0, 6);
  }, [existingBadges, badgeQuery]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.techBadges.some((b) => b.toLowerCase().includes(q)),
    );
  }, [items, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT });
    setPendingImageFile(null);
    setBadgeQuery("");
    setBadgeOpen(false);
    setModalOpen(true);
  };

  const openEdit = (item: AdminProduct) => {
    setEditingId(item.id);
    setForm({
      slug: item.slug,
      name: item.name,
      tagline: item.tagline,
      description: item.description,
      iconKey: item.iconKey,
      thumbnailUrl: item.thumbnailUrl,
      techBadges: item.techBadges,
      githubUrl: item.githubUrl,
      liveUrl: item.liveUrl,
      ctaLabel: item.ctaLabel,
      isPublished: item.isPublished,
      displayOrder: item.displayOrder,
    });
    setPendingImageFile(null);
    setBadgeQuery("");
    setBadgeOpen(false);
    setModalOpen(true);
  };

  const toggleBadge = (badge: string) => {
    setForm((prev) => {
      const exists = prev.techBadges.some((b) => b.toLowerCase() === badge.toLowerCase());
      return {
        ...prev,
        techBadges: exists
          ? prev.techBadges.filter((b) => b.toLowerCase() !== badge.toLowerCase())
          : [...prev.techBadges, badge],
      };
    });
  };

  const addCustomBadge = (raw: string) => {
    const clean = raw.trim().replace(/,$/, "");
    if (!clean) return;
    setForm((prev) => {
      if (prev.techBadges.some((b) => b.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, techBadges: [...prev.techBadges, clean] };
    });
    setBadgeQuery("");
  };

  const handleBadgeKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCustomBadge(badgeQuery);
    } else if (e.key === "Backspace" && !badgeQuery && form.techBadges.length > 0) {
      setForm((prev) => ({ ...prev, techBadges: prev.techBadges.slice(0, -1) }));
    }
  };

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setPendingImageFile(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const pendingTag = badgeQuery.trim();
    const finalBadges =
      pendingTag && !form.techBadges.some((b) => b.toLowerCase() === pendingTag.toLowerCase())
        ? [...form.techBadges, pendingTag]
        : form.techBadges;

    if (finalBadges.length === 0) {
      toast.error("Add at least one tech badge.");
      return;
    }

    setSaving(true);
    try {
      let thumbnailUrl = form.thumbnailUrl?.trim() || null;
      if (pendingImageFile) {
        const uploaded = await uploadAdminProjectImage(pendingImageFile);
        thumbnailUrl = uploaded.url;
      }

      const derivedIcon = form.name.trim().slice(0, 2).toUpperCase() || "PR";
      const payload: AdminProductInput = {
        ...form,
        iconKey: editingId ? form.iconKey : derivedIcon,
        ctaLabel: form.ctaLabel || "Live Demo",
        thumbnailUrl,
        techBadges: finalBadges,
        githubUrl: form.githubUrl?.trim() || null,
        liveUrl: form.liveUrl?.trim() || null,
        displayOrder: 0,
      };

      if (editingId) {
        await updateAdminProduct(editingId, payload);
        toast.success("Product updated");
      } else {
        await createAdminProduct(payload);
        toast.success("Product created");
      }
      invalidateCachePrefix("overview");
      setPendingImageFile(null);
      setModalOpen(false);
      load(true);
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteAdminProduct(deleteTarget.id);
      toast.success("Product deleted");
      setDeleteTarget(null);
      invalidateCachePrefix("overview");
      load(true);
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xs">
          <AdminIcon
            name="search"
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted,#646d67)] pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] pl-9 pr-3.5 py-2 text-xs font-medium text-[var(--ink,#131a15)] placeholder:text-[var(--muted,#646d67)]"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="admin-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer shadow-xs"
        >
          <AdminIcon name="plus" className="w-4 h-4" />
          New Product
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="admin-skeleton h-4 w-32" />
                  <div className="admin-skeleton h-3 w-24" />
                </div>
                <div className="admin-skeleton h-5 w-16 rounded-full!" />
              </div>
              <div className="space-y-2">
                <div className="admin-skeleton h-3 w-full" />
                <div className="admin-skeleton h-3 w-2/3" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--hair,#e3e7e4)]">
                <div className="admin-skeleton h-9 w-16 rounded-full!" />
                <div className="admin-skeleton h-9 w-9 rounded-full!" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-10 text-center space-y-2">
          <AdminIcon name="products" className="w-8 h-8 mx-auto text-[var(--muted,#646d67)]" />
          <p className="text-sm font-bold">No products found</p>
          <p className="text-xs text-[var(--muted,#646d67)]">
            Add a shipped product or tool to showcase in your Products window.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 flex flex-col justify-between gap-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="space-y-3">
                {item.thumbnailUrl && (
                  <div className="h-28 w-full rounded-xl overflow-hidden border border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)]">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[var(--ink,#131a15)] truncate">{item.name}</h3>
                    <p className="text-xs text-[var(--muted,#646d67)] truncate">{item.tagline}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.isPublished
                        ? "bg-[var(--g-100,#e3f2e9)] text-[var(--g-700,#1d7347)]"
                        : "bg-[#fffaeb] text-[#b54708]"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="text-xs text-[var(--muted,#646d67)] leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {item.techBadges.map((badge) => (
                    <span
                      key={badge}
                      className="rounded-full border border-[var(--hair,#e3e7e4)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted,#646d67)]"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--hair,#e3e7e4)]">
                <div className="flex items-center gap-2">
                  {item.githubUrl && (
                    <a
                      href={item.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--hair,#e3e7e4)] px-3 py-1 text-[11px] font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition"
                    >
                      GitHub
                      <AdminIcon name="out" className="w-3 h-3" />
                    </a>
                  )}
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--g-100,#e3f2e9)] px-3 py-1 text-[11px] font-bold text-[var(--g-700,#1d7347)] hover:brightness-95 transition"
                    >
                      Live
                      <AdminIcon name="out" className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="h-10 sm:h-9 inline-flex items-center gap-1.5 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition cursor-pointer"
                  >
                    <AdminIcon name="edit" className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.name}`}
                    className="h-10 w-10 sm:h-9 sm:w-9 rounded-full border border-[var(--hair,#e3e7e4)] flex items-center justify-center text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer"
                  >
                    <AdminIcon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Product" : "New Product"}
        subtitle="Products appear in the Products & Demos window, newest first."
        maxWidth="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[var(--hair,#e3e7e4)] px-4 py-2 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="product-modal-form"
              disabled={saving}
              className="admin-btn-primary rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? (pendingImageFile ? "Uploading & Saving..." : "Saving...") : editingId ? "Save Changes" : "Create Product"}
            </button>
          </>
        }
      >
        <form id="product-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prod-name" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Name
              </label>
              <input
                id="prod-name"
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug: editingId ? prev.slug : slugify(name),
                  }));
                }}
                required
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-slug" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Slug
              </label>
              <input
                id="prod-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                className="admin-input font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prod-tagline" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Tagline
              </label>
              <input
                id="prod-tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                required
                className="admin-input"
              />
            </div>

            {/* Product Cover Image Upload (with Fallback) */}
            <div className="space-y-1.5">
              <label htmlFor="prod-image" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Cover Image (optional)
              </label>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="prod-image"
                  className="flex-1 rounded-xl border border-dashed border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)] px-3 py-2 text-xs font-medium text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] transition cursor-pointer truncate"
                >
                  {pendingImageFile
                    ? pendingImageFile.name
                    : form.thumbnailUrl
                      ? "Image attached (click to replace)"
                      : "Select PNG / JPG / WebP"}
                </label>
                <input
                  id="prod-image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={handleImageSelect}
                  disabled={saving}
                  className="sr-only"
                />
                {(pendingImageFile || form.thumbnailUrl) && (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingImageFile(null);
                      setForm((prev) => ({ ...prev, thumbnailUrl: null }));
                    }}
                    className="rounded-xl border border-[var(--hair,#e3e7e4)] px-2.5 py-2 text-xs font-semibold text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[var(--muted,#646d67)]">
                Uploads on submit; falls back to default mark if empty.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-desc" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Description
            </label>
            <textarea
              id="prod-desc"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              required
              minLength={10}
              className="admin-input"
            />
          </div>

          {/* Tech Badges Multi-Select Combobox */}
          <div className="space-y-2 relative" ref={badgeBoxRef}>
            <label htmlFor="prod-badges" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Tech Badges
            </label>
            <input
              id="prod-badges"
              value={badgeQuery}
              onFocus={() => setBadgeOpen(true)}
              onChange={(e) => {
                setBadgeQuery(e.target.value);
                setBadgeOpen(true);
              }}
              onKeyDown={handleBadgeKeyDown}
              placeholder="Type to filter or press Enter to add..."
              autoComplete="off"
              className="admin-input"
            />
            {form.techBadges.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {form.techBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--panel,#f5f6f5)] border border-[var(--hair,#e3e7e4)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink,#131a15)]"
                  >
                    {badge}
                    <button
                      type="button"
                      onClick={() => toggleBadge(badge)}
                      aria-label={`Remove ${badge}`}
                      className="text-[var(--muted,#646d67)] hover:text-[#d92d20] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {badgeOpen && (filteredBadgeSuggestions.length > 0 || badgeQuery.trim()) && (
              <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] shadow-lg py-1 max-h-52 overflow-y-auto">
                {filteredBadgeSuggestions.map((badge) => {
                  const checked = form.techBadges.some((b) => b.toLowerCase() === badge.toLowerCase());
                  return (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => toggleBadge(badge)}
                      className="w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between hover:bg-[var(--panel,#f5f6f5)] transition cursor-pointer"
                    >
                      <span>{badge}</span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          checked
                            ? "bg-[var(--g-600,#27865a)] border-[var(--g-600,#27865a)] text-white"
                            : "border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)]"
                        }`}
                      >
                        {checked && <AdminIcon name="check" className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
                {badgeQuery.trim() &&
                  !existingBadges.some((b) => b.toLowerCase() === badgeQuery.trim().toLowerCase()) && (
                    <button
                      type="button"
                      onClick={() => addCustomBadge(badgeQuery)}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-[var(--g-700,#1d7347)] hover:bg-[var(--g-100,#e3f2e9)] transition cursor-pointer"
                    >
                      + Add &ldquo;{badgeQuery.trim()}&rdquo;
                    </button>
                  )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prod-github" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                GitHub URL (optional)
              </label>
              <input
                id="prod-github"
                value={form.githubUrl ?? ""}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value || null })}
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-live" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Live URL (optional)
              </label>
              <input
                id="prod-live"
                value={form.liveUrl ?? ""}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value || null })}
                className="admin-input"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published on public portfolio
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Product"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
