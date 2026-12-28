"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch, formatDate } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<{
        notifications: NotificationItem[];
        unreadCount: number;
      }>("/api/notifications?limit=12");
      setItems(data.notifications || []);
      setUnread(data.unreadCount || 0);
    } catch {
      // Silently fail if session temporarily unavailable
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{
      notifications: NotificationItem[];
      unreadCount: number;
    }>("/api/notifications?limit=12")
      .then((data) => {
        if (!cancelled) {
          setItems(data.notifications || []);
          setUnread(data.unreadCount || 0);
        }
      })
      .catch(() => {
        // Silently fail if session temporarily unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH" });
      setUnread(0);
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  }

  async function markRead(id: string) {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      // ignore
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) void load();
        }}
        aria-label="Notifications"
        className="relative grid size-9 place-items-center rounded-full border border-ink/10 bg-white text-forest transition-colors hover:bg-sand"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-forest px-1 text-[9px] font-extrabold text-lime">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-card">
            <div className="flex items-center justify-between border-b border-ink/10 bg-paper px-4 py-3">
              <p className="text-xs font-extrabold text-forest">Notifications</p>
              {unread > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-olive hover:text-forest"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                  You&apos;re all caught up.
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className={`border-b border-ink/[0.06] px-4 py-3 last:border-b-0 ${
                      item.isRead ? "bg-white" : "bg-lime/15"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-ink">{item.title}</p>
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          className="shrink-0 text-[10px] font-bold text-olive hover:underline"
                        >
                          Read
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      {item.message}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground/80">
                        {formatDate(item.createdAt)}
                      </span>
                      {item.link && (
                        <Link
                          href={item.link}
                          onClick={() => setOpen(false)}
                          className="text-[10px] font-extrabold text-forest hover:underline"
                        >
                          View ↗
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
