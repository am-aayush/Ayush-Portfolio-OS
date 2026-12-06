import { ChangeEvent, FormEvent, KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  createAdminProject,
  deleteAdminProject,
  getAdminProjects,
  UnauthorizedError,
  updateAdminProject,
  uploadAdminProjectImage,
} from "../../services/adminApi";
import { getCached, invalidateCachePrefix, setCached } from "../cache";
import type { AdminProject, AdminProjectInput } from "../types";
import { slugify } from "../utils";
import { AdminIcon } from "./AdminIcons";
import { ConfirmDialog, Modal } from "./Modal";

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

const COLOR_SWATCHES: { value: AdminProjectInput["color"]; hex: string; label: string }[] = [
  { value: "coral", hex: "#ff5a36", label: "Coral" },
  { value: "cyan", hex: "#06b6d4", label: "Cyan" },
  { value: "violet", hex: "#8b5cf6", label: "Violet" },
  { value: "amber", hex: "#f59e0b", label: "Amber" },
  { value: "rose", hex: "#f43f5e", label: "Rose" },
  { value: "blue", hex: "#27865a", label: "Forest" },
];

const DEFAULT_CATEGORIES = ["Web Apps", "Desktop & Systems", "AI & Agents"];

export function ProjectsTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [items, setItems] = useState<AdminProject[]>(() => getCached<AdminProject[]>("projects") ?? []);
  const [loading, setLoading] = useState<boolean>(() => !getCached("projects"));
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AdminProjectInput>(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryBoxRef = useRef<HTMLDivElement>(null);

  const [techQuery, setTechQuery] = useState("");
  const [techOpen, setTechOpen] = useState(false);
  const techBoxRef = useRef<HTMLDivElement>(null);

  const [deleteTarget, setDeleteTarget] = useState<AdminProject | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    (force = false) => {
      if (!force) {
        const cached = getCached<AdminProject[]>("projects");
        if (cached) {
          setItems(cached);
          setLoading(false);
          return;
        }
      }
      setLoading(true);
      getAdminProjects()
        .then((data) => {
          setCached("projects", data);
          setItems(data);
        })
        .catch((err) => {
          if (err instanceof UnauthorizedError) onUnauthorized();
          else toast.error(err instanceof Error ? err.message : "Failed to load projects");
        })
        .finally(() => setLoading(false));
    },
    [onUnauthorized],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  // Close combobox dropdowns on outside pointerdown
  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (categoryBoxRef.current && target && !categoryBoxRef.current.contains(target)) {
        setCategoryOpen(false);
      }
      if (techBoxRef.current && target && !techBoxRef.current.contains(target)) {
        setTechOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const existingCategories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const p of items) {
      if (p.category.trim()) set.add(p.category.trim());
    }
    return Array.from(set);
  }, [items]);

  const filteredCategories = useMemo(() => {
    const q = form.category.trim().toLowerCase();
    const matches = q ? existingCategories.filter((c) => c.toLowerCase().includes(q)) : existingCategories;
    return matches.slice(0, 6);
  }, [existingCategories, form.category]);

  const existingTechStacks = useMemo(() => {
    const set = new Set<string>();
    for (const p of items) {
      for (const tech of p.techStack) {
        if (tech.trim()) set.add(tech.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredTechSuggestions = useMemo(() => {
    const q = techQuery.trim().toLowerCase();
    const matches = q ? existingTechStacks.filter((t) => t.toLowerCase().includes(q)) : existingTechStacks;
    return matches.slice(0, 6);
  }, [existingTechStacks, techQuery]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter === "published" && !item.isPublished) return false;
      if (statusFilter === "draft" && item.isPublished) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, search, statusFilter]);

  const clearPendingImage = useCallback(() => {
    setPendingImageFile(null);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT });
    clearPendingImage();
    setTechQuery("");
    setCategoryOpen(false);
    setTechOpen(false);
    setModalOpen(true);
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
    clearPendingImage();
    setTechQuery("");
    setCategoryOpen(false);
    setTechOpen(false);
    setModalOpen(true);
  };

  const toggleTechTag = (tag: string) => {
    setForm((prev) => {
      const exists = prev.techStack.some((t) => t.toLowerCase() === tag.toLowerCase());
      return {
        ...prev,
        techStack: exists
          ? prev.techStack.filter((t) => t.toLowerCase() !== tag.toLowerCase())
          : [...prev.techStack, tag],
      };
    });
  };

  const addCustomTech = (raw: string) => {
    const clean = raw.trim().replace(/,$/, "");
    if (!clean) return;
    setForm((prev) => {
      if (prev.techStack.some((t) => t.toLowerCase() === clean.toLowerCase())) return prev;
      return { ...prev, techStack: [...prev.techStack, clean] };
    });
    setTechQuery("");
  };

  const handleTechKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCustomTech(techQuery);
    } else if (e.key === "Backspace" && !techQuery && form.techStack.length > 0) {
      setForm((prev) => ({ ...prev, techStack: prev.techStack.slice(0, -1) }));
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

    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setPendingImageFile(file);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const pendingTag = techQuery.trim();
    const finalStack = pendingTag && !form.techStack.some((t) => t.toLowerCase() === pendingTag.toLowerCase())
      ? [...form.techStack, pendingTag]
      : form.techStack;

    if (finalStack.length === 0) {
      toast.error("Add at least one tech stack tag.");
      return;
    }

    setSaving(true);
    try {
      let thumbnailUrl = form.thumbnailUrl?.trim() || null;
      if (pendingImageFile) {
        const uploaded = await uploadAdminProjectImage(pendingImageFile);
        thumbnailUrl = uploaded.url;
      }

      const payload: AdminProjectInput = {
        ...form,
        category: form.category.trim() || "Web Apps",
        techStack: finalStack,
        thumbnailUrl,
        githubUrl: form.githubUrl?.trim() || null,
        liveUrl: form.liveUrl?.trim() || null,
        displayOrder: 0,
      };

      if (editingId) {
        await updateAdminProject(editingId, payload);
        toast.success("Project updated");
      } else {
        await createAdminProject(payload);
        toast.success("Project created");
      }
      invalidateCachePrefix("overview");
      clearPendingImage();
      setModalOpen(false);
      load(true);
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteAdminProject(deleteTarget.id);
      toast.success("Project deleted");
      setDeleteTarget(null);
      invalidateCachePrefix("overview");
      load(true);
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to delete project");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <AdminIcon
              name="search"
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted,#646d67)] pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or stack..."
              className="w-full rounded-full border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] pl-9 pr-3.5 py-2 text-xs font-medium text-[var(--ink,#131a15)] placeholder:text-[var(--muted,#646d67)]"
            />
          </div>

          <div className="inline-flex rounded-full border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-1 gap-1">
            {(["all", "published", "draft"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-xs capitalize font-semibold transition cursor-pointer ${
                  statusFilter === status
                    ? "bg-[var(--g-100,#e3f2e9)] text-[var(--g-700,#1d7347)]"
                    : "text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="admin-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer shadow-xs"
        >
          <AdminIcon name="plus" className="w-4 h-4" />
          New Project
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="admin-skeleton h-3 w-3 rounded-full!" />
                  <div className="admin-skeleton h-4 w-32" />
                </div>
                <div className="admin-skeleton h-5 w-16 rounded-full!" />
              </div>
              <div className="space-y-2">
                <div className="admin-skeleton h-3 w-full" />
                <div className="admin-skeleton h-3 w-3/4" />
              </div>
              <div className="flex gap-1.5">
                <div className="admin-skeleton h-5 w-14 rounded-full!" />
                <div className="admin-skeleton h-5 w-16 rounded-full!" />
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
          <AdminIcon name="projects" className="w-8 h-8 mx-auto text-[var(--muted,#646d67)]" />
          <p className="text-sm font-bold">No matching projects</p>
          <p className="text-xs text-[var(--muted,#646d67)]">
            Try adjusting your search or create a new project case study.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const swatch = COLOR_SWATCHES.find((c) => c.value === item.color)?.hex ?? "#27865a";
            return (
              <article
                key={item.id}
                className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 flex flex-col justify-between gap-4 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="space-y-3">
                  {item.thumbnailUrl && (
                    <div className="h-28 w-full rounded-xl overflow-hidden border border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)]">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: swatch }} />
                      <h3 className="text-sm font-bold text-[var(--ink,#131a15)] truncate">{item.title}</h3>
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

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--panel,#f5f6f5)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted,#646d67)]">
                      {item.category}
                    </span>
                    {item.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--g-100,#e3f2e9)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--g-700,#1d7347)]">
                        <AdminIcon name="star" className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[var(--muted,#646d67)] line-clamp-2 leading-relaxed">
                    {item.shortSummary}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--hair,#e3e7e4)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted,#646d67)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--hair,#e3e7e4)]">
                  <span className="admin-tabular text-[11px] text-[var(--muted,#646d67)]">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>

                  <div className="flex items-center gap-2">
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${item.title} live link`}
                        className="h-10 w-10 sm:h-9 sm:w-9 rounded-full border border-[var(--hair,#e3e7e4)] flex items-center justify-center text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] hover:bg-black/5 transition"
                      >
                        <AdminIcon name="out" className="w-4 h-4" />
                      </a>
                    )}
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
                      aria-label={`Delete ${item.title}`}
                      className="h-10 w-10 sm:h-9 sm:w-9 rounded-full border border-[var(--hair,#e3e7e4)] flex items-center justify-center text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer"
                    >
                      <AdminIcon name="trash" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Project" : "New Project"}
        subtitle="Featured projects appear first, sorted newest to oldest."
        maxWidth="xl"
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
              form="project-modal-form"
              disabled={saving}
              className="admin-btn-primary rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? (pendingImageFile ? "Uploading & Saving..." : "Saving...") : editingId ? "Save Changes" : "Create Project"}
            </button>
          </>
        }
      >
        <form id="project-modal-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-title" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Title
              </label>
              <input
                id="proj-title"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingId ? prev.slug : slugify(title),
                  }));
                }}
                required
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-slug" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Slug
              </label>
              <input
                id="proj-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                className="admin-input font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Existing Category Combobox */}
            <div className="space-y-1.5" ref={categoryBoxRef}>
              <label htmlFor="proj-category" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Category
              </label>
              <div className="relative">
                <input
                  id="proj-category"
                  value={form.category}
                  onFocus={() => setCategoryOpen(true)}
                  onChange={(e) => {
                    setForm({ ...form, category: e.target.value });
                    setCategoryOpen(true);
                  }}
                  placeholder="Select or type a new category"
                  required
                  autoComplete="off"
                  className="admin-input"
                />
                {categoryOpen && (filteredCategories.length > 0 || form.category.trim()) && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] shadow-lg py-1 max-h-48 overflow-y-auto">
                    {filteredCategories.map((cat) => {
                      const active = cat.toLowerCase() === form.category.trim().toLowerCase();
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setForm({ ...form, category: cat });
                            setCategoryOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between hover:bg-[var(--panel,#f5f6f5)] transition cursor-pointer"
                        >
                          <span>{cat}</span>
                          {active && <AdminIcon name="check" className="w-3.5 h-3.5 text-[var(--g-600,#27865a)]" />}
                        </button>
                      );
                    })}
                    {form.category.trim() &&
                      !existingCategories.some((c) => c.toLowerCase() === form.category.trim().toLowerCase()) && (
                        <button
                          type="button"
                          onClick={() => setCategoryOpen(false)}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-[var(--g-700,#1d7347)] hover:bg-[var(--g-100,#e3f2e9)] transition cursor-pointer"
                        >
                          + Use &ldquo;{form.category.trim()}&rdquo; as new category
                        </button>
                      )}
                  </div>
                )}
              </div>
            </div>

            {/* Project Cover Image Upload (with Fallback) */}
            <div className="space-y-1.5">
              <label htmlFor="proj-image" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Cover Image (optional)
              </label>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="proj-image"
                  className="flex-1 rounded-xl border border-dashed border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)] px-3 py-2 text-xs font-medium text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)] transition cursor-pointer truncate"
                >
                  {pendingImageFile
                    ? pendingImageFile.name
                    : form.thumbnailUrl
                      ? "Image attached (click to replace)"
                      : "Select PNG / JPG / WebP"}
                </label>
                <input
                  id="proj-image"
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
                      clearPendingImage();
                      setForm((prev) => ({ ...prev, thumbnailUrl: null }));
                    }}
                    className="rounded-xl border border-[var(--hair,#e3e7e4)] px-2.5 py-2 text-xs font-semibold text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[var(--muted,#646d67)]">
                Uploads on submit; falls back to the color preview card if empty.
              </p>
            </div>
          </div>

          {/* Tech Stack Multi-Select Combobox */}
          <div className="space-y-2 relative" ref={techBoxRef}>
            <label htmlFor="proj-tech" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Tech Stack
            </label>
            <input
              id="proj-tech"
              value={techQuery}
              onFocus={() => setTechOpen(true)}
              onChange={(e) => {
                setTechQuery(e.target.value);
                setTechOpen(true);
              }}
              onKeyDown={handleTechKeyDown}
              placeholder="Type to filter or press Enter to add..."
              autoComplete="off"
              className="admin-input"
            />
            {form.techStack.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {form.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--panel,#f5f6f5)] border border-[var(--hair,#e3e7e4)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink,#131a15)]"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => toggleTechTag(tech)}
                      aria-label={`Remove ${tech}`}
                      className="text-[var(--muted,#646d67)] hover:text-[#d92d20] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {techOpen && (filteredTechSuggestions.length > 0 || techQuery.trim()) && (
              <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] shadow-lg py-1 max-h-52 overflow-y-auto">
                {filteredTechSuggestions.map((tech) => {
                  const checked = form.techStack.some((t) => t.toLowerCase() === tech.toLowerCase());
                  return (
                    <button
                      key={tech}
                      type="button"
                      onClick={() => toggleTechTag(tech)}
                      className="w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between hover:bg-[var(--panel,#f5f6f5)] transition cursor-pointer"
                    >
                      <span>{tech}</span>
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
                {techQuery.trim() &&
                  !existingTechStacks.some((t) => t.toLowerCase() === techQuery.trim().toLowerCase()) && (
                    <button
                      type="button"
                      onClick={() => addCustomTech(techQuery)}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-[var(--g-700,#1d7347)] hover:bg-[var(--g-100,#e3f2e9)] transition cursor-pointer"
                    >
                      + Add &ldquo;{techQuery.trim()}&rdquo;
                    </button>
                  )}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[var(--ink,#131a15)]">Fallback Color</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((swatch) => {
                const selected = form.color === swatch.value;
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    onClick={() => setForm({ ...form, color: swatch.value })}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      selected
                        ? "border-[var(--g-600,#27865a)] bg-[var(--g-100,#e3f2e9)] text-[var(--g-950,#0d3a23)]"
                        : "border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)] text-[var(--ink,#131a15)]"
                    }`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: swatch.hex }} />
                    {swatch.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="proj-summary" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
              Short Summary
            </label>
            <input
              id="proj-summary"
              value={form.shortSummary}
              onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
              required
              minLength={10}
              className="admin-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-problem" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Problem
              </label>
              <textarea
                id="proj-problem"
                value={form.problem}
                onChange={(e) => setForm({ ...form, problem: e.target.value })}
                rows={3}
                required
                minLength={10}
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-arch" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Architecture
              </label>
              <textarea
                id="proj-arch"
                value={form.architecture}
                onChange={(e) => setForm({ ...form, architecture: e.target.value })}
                rows={3}
                required
                minLength={10}
                className="admin-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="proj-github" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                GitHub URL (optional)
              </label>
              <input
                id="proj-github"
                value={form.githubUrl ?? ""}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value || null })}
                placeholder="https://github.com/..."
                className="admin-input"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="proj-live" className="block text-xs font-semibold text-[var(--ink,#131a15)]">
                Live URL (optional)
              </label>
              <input
                id="proj-live"
                value={form.liveUrl ?? ""}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value || null })}
                placeholder="https://..."
                className="admin-input"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published on public portfolio
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured case study
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
}
