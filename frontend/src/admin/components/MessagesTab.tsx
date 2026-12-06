import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  deleteAdminMessage,
  getAdminMessages,
  UnauthorizedError,
  updateAdminMessageStatus,
} from "../../services/adminApi";
import { getCached, invalidateCachePrefix, setCached } from "../cache";
import type { AdminContactMessage, MessageStatus } from "../types";
import { AdminIcon } from "./AdminIcons";
import { ConfirmDialog, Modal } from "./Modal";

const FILTERS: (MessageStatus | "all")[] = ["all", "unread", "read", "replied", "archived"];

const STATUS_BADGE: Record<MessageStatus, string> = {
  unread: "bg-[#fffaeb] text-[#b54708]",
  read: "bg-[#e6eefc] text-[#1f4fa8]",
  replied: "bg-[var(--g-100,#e3f2e9)] text-[var(--g-700,#1d7347)]",
  archived: "bg-[var(--panel,#f5f6f5)] text-[var(--muted,#646d67)]",
};

export function MessagesTab({
  onUnauthorized,
  onUnreadChange,
}: {
  onUnauthorized: () => void;
  onUnreadChange?: () => void;
}) {
  const [filter, setFilter] = useState<MessageStatus | "all">("all");
  const [messages, setMessages] = useState<AdminContactMessage[]>(
    () => getCached<AdminContactMessage[]>("messages:all") ?? [],
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState<boolean>(() => !getCached("messages:all"));

  const [selected, setSelected] = useState<AdminContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    (force = false) => {
      const cacheKey = `messages:${filter}`;
      if (!force) {
        const cached = getCached<AdminContactMessage[]>(cacheKey);
        if (cached) {
          setMessages(cached);
          setLoading(false);
          return;
        }
      }
      setLoading(true);
      getAdminMessages(filter === "all" ? undefined : filter)
        .then((data) => {
          setCached(cacheKey, data);
          setMessages(data);
        })
        .catch((err) => {
          if (err instanceof UnauthorizedError) onUnauthorized();
          else toast.error(err instanceof Error ? err.message : "Failed to load messages");
        })
        .finally(() => setLoading(false));
    },
    [filter, onUnauthorized],
  );

  useEffect(() => {
    load(false);
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }, [messages, search]);

  const changeStatus = async (id: string, status: MessageStatus) => {
    try {
      const updated = await updateAdminMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setSelected((prev) => (prev && prev.id === id ? updated : prev));
      invalidateCachePrefix("messages");
      invalidateCachePrefix("overview");
      onUnreadChange?.();
      toast.success(`Marked as ${status}`);
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteAdminMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
      invalidateCachePrefix("messages");
      invalidateCachePrefix("overview");
      onUnreadChange?.();
      toast.success("Message deleted");
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else toast.error(err instanceof Error ? err.message : "Failed to delete message");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <AdminIcon
            name="search"
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted,#646d67)] pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender or message..."
            className="w-full rounded-full border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] pl-9 pr-3.5 py-2 text-xs font-medium text-[var(--ink,#131a15)] placeholder:text-[var(--muted,#646d67)]"
          />
        </div>

        <div className="inline-flex flex-wrap rounded-full border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-1 gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-xs capitalize font-semibold transition cursor-pointer ${
                filter === f
                  ? "bg-[var(--g-100,#e3f2e9)] text-[var(--g-700,#1d7347)]"
                  : "text-[var(--muted,#646d67)] hover:text-[var(--ink,#131a15)]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="admin-skeleton h-4 w-44" />
                <div className="admin-skeleton h-5 w-20 rounded-full!" />
              </div>
              <div className="admin-skeleton h-3 w-full" />
              <div className="admin-skeleton h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--card,#fdfdfc)] p-10 text-center space-y-2">
          <AdminIcon name="mail" className="w-8 h-8 mx-auto text-[var(--muted,#646d67)]" />
          <p className="text-sm font-bold">Inbox is clear</p>
          <p className="text-xs text-[var(--muted,#646d67)]">No messages match the current filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <article
              key={msg.id}
              role="button"
              tabIndex={0}
              aria-label={`Open message from ${msg.name}, status ${msg.status}`}
              onClick={() => setSelected(msg)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(msg);
                }
              }}
              className={`cursor-pointer rounded-[var(--r-md,20px)] border bg-[var(--card,#fdfdfc)] p-4 sm:p-5 space-y-2 transition hover:-translate-y-0.5 shadow-2xs ${
                msg.status === "unread" ? "border-[var(--g-600,#27865a)]" : "border-[var(--hair,#e3e7e4)]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-bold text-[var(--ink,#131a15)] truncate">{msg.name}</span>
                  <span className="text-xs text-[var(--muted,#646d67)] truncate">&lt;{msg.email}&gt;</span>
                </div>
                <div className="flex items-center gap-2 text-xs shrink-0">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_BADGE[msg.status]}`}>
                    {msg.status}
                  </span>
                  <span className="admin-tabular text-[11px] text-[var(--muted,#646d67)]">
                    {new Date(msg.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[var(--muted,#646d67)] line-clamp-2 leading-relaxed">{msg.message}</p>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? "Message"}
        subtitle={selected ? `${selected.email} · ${new Date(selected.createdAt).toLocaleString()}` : undefined}
        maxWidth="md"
        footer={
          selected && (
            <div className="flex flex-wrap items-center justify-between gap-2 w-full">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-1.5 text-xs font-semibold text-[#d92d20] hover:bg-[#fef3f2] transition cursor-pointer"
              >
                <AdminIcon name="trash" className="w-3.5 h-3.5" />
                Delete
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {selected.status !== "read" && (
                  <button
                    type="button"
                    onClick={() => void changeStatus(selected.id, "read")}
                    className="rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink,#131a15)] hover:bg-black/5 transition cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
                {selected.status !== "replied" && (
                  <button
                    type="button"
                    onClick={() => void changeStatus(selected.id, "replied")}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-1.5 text-xs font-semibold text-[var(--g-700,#1d7347)] hover:bg-[var(--g-100,#e3f2e9)] transition cursor-pointer"
                  >
                    <AdminIcon name="check" className="w-3.5 h-3.5" />
                    Replied
                  </button>
                )}
                {selected.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() => void changeStatus(selected.id, "archived")}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--hair,#e3e7e4)] px-3.5 py-1.5 text-xs font-semibold text-[var(--muted,#646d67)] hover:bg-black/5 transition cursor-pointer"
                  >
                    <AdminIcon name="archive" className="w-3.5 h-3.5" />
                    Archive
                  </button>
                )}
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: Your message on Ayush OS")}`}
                  className="admin-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition"
                >
                  <AdminIcon name="mail" className="w-3.5 h-3.5" />
                  Reply
                </a>
              </div>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_BADGE[selected.status]}`}>
              {selected.status}
            </span>
            <div className="rounded-[var(--r-md,20px)] border border-[var(--hair,#e3e7e4)] bg-[var(--panel,#f5f6f5)] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[var(--ink,#131a15)]">
              {selected.message}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Message"
        description={`Are you sure you want to delete the inquiry from "${deleteTarget?.name}"?`}
        loading={deleting}
      />
    </div>
  );
}
