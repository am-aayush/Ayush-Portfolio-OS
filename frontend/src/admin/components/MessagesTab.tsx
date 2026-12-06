import { useCallback, useEffect, useState } from "react";
import {
  deleteAdminMessage,
  getAdminMessages,
  UnauthorizedError,
  updateAdminMessageStatus,
} from "../../services/adminApi";
import type { AdminContactMessage, MessageStatus } from "../types";

const FILTERS: (MessageStatus | "all")[] = ["all", "unread", "read", "replied", "archived"];

export function MessagesTab({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [filter, setFilter] = useState<MessageStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    getAdminMessages(filter === "all" ? undefined : filter)
      .then(setMessages)
      .catch((err) => {
        if (err instanceof UnauthorizedError) onUnauthorized();
        else setError(err instanceof Error ? err.message : "Failed to load messages");
      })
      .finally(() => setLoading(false));
  }, [filter, onUnauthorized]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id: string, status: MessageStatus) => {
    try {
      const updated = await updateAdminMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      if (err instanceof UnauthorizedError) onUnauthorized();
      else setError(err instanceof Error ? err.message : "Failed to delete message");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Contact Inbox</h2>
          <p className="text-xs text-neutral-400">Review inquiries submitted via the Contact window.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-2.5 py-1 text-xs capitalize ${
                filter === f ? "bg-orange-600 text-white" : "bg-neutral-900 border border-neutral-800 text-neutral-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {loading ? (
        <p className="text-sm text-neutral-400">Loading messages...</p>
      ) : messages.length === 0 ? (
        <p className="text-sm text-neutral-400">No messages in this view.</p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <article key={msg.id} className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-medium">{msg.name}</span>
                  <span className="text-xs text-neutral-400 ml-2">&lt;{msg.email}&gt;</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-neutral-800 px-2 py-0.5 capitalize text-neutral-300">{msg.status}</span>
                  <span className="text-neutral-500">{new Date(msg.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <p className="text-xs text-neutral-300 whitespace-pre-wrap">{msg.message}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent("Re: Your message on Ayush OS")}`}
                  className="rounded-md bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 text-neutral-100"
                >
                  Reply via Email
                </a>
                {msg.status !== "read" && (
                  <button
                    onClick={() => void changeStatus(msg.id, "read")}
                    className="rounded-md border border-neutral-700 px-2.5 py-1 hover:bg-neutral-800"
                  >
                    Mark Read
                  </button>
                )}
                {msg.status !== "replied" && (
                  <button
                    onClick={() => void changeStatus(msg.id, "replied")}
                    className="rounded-md border border-neutral-700 px-2.5 py-1 hover:bg-neutral-800"
                  >
                    Mark Replied
                  </button>
                )}
                {msg.status !== "archived" && (
                  <button
                    onClick={() => void changeStatus(msg.id, "archived")}
                    className="rounded-md border border-neutral-700 px-2.5 py-1 hover:bg-neutral-800"
                  >
                    Archive
                  </button>
                )}
                <button
                  onClick={() => void handleDelete(msg.id)}
                  className="ml-auto rounded-md border border-red-900/60 text-red-400 px-2.5 py-1 hover:bg-red-950/60"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
