"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";

type Notice = {
  id: number;
  kind: "success" | "error" | "info";
  message: string;
};
let toastId = 0;

export function ToastProvider() {
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    const receive = (event: Event) => {
      const custom = event as CustomEvent<{
        kind: Notice["kind"];
        message: string;
      }>;
      const id = ++toastId;
      setNotices((items) => [...items, { id, ...custom.detail }].slice(-4));
      window.setTimeout(
        () => setNotices((items) => items.filter((item) => item.id !== id)),
        4200,
      );
    };
    window.addEventListener("gearshare:toast", receive);
    return () => window.removeEventListener("gearshare:toast", receive);
  }, []);

  return (
    <div
      className="pointer-events-none fixed right-4 top-20 z-[120] flex w-[min(92vw,360px)] flex-col gap-2"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {notices.map((notice) => {
          const Icon =
            notice.kind === "success"
              ? CheckCircle2
              : notice.kind === "error"
                ? XCircle
                : Info;
          return (
            <motion.div
              key={notice.id}
              role={notice.kind === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={`toast-notice pointer-events-auto toast-${notice.kind}`}
            >
              <Icon size={18} className="shrink-0" />
              <p className="flex-1 text-xs font-semibold leading-5">
                {notice.message}
              </p>
              <button
                type="button"
                onClick={() =>
                  setNotices((items) =>
                    items.filter((item) => item.id !== notice.id),
                  )
                }
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
