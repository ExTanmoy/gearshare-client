
"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";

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

      setNotices((items) =>
        [...items, { id, ...custom.detail }].slice(-4)
      );

      window.setTimeout(() => {
        setNotices((items) =>
          items.filter((item) => item.id !== id)
        );
      }, 4200);
    };

    window.addEventListener("gearshare:toast", receive);

    return () =>
      window.removeEventListener("gearshare:toast", receive);
  }, []);

  return (
    <div
      className="fixed right-4 top-20 z-120 flex w-[min(92vw,360px)] flex-col gap-2"
      aria-live="polite"
    >
      {notices.map((notice) => {
        const Icon =
          notice.kind === "success"
            ? CheckCircle2
            : notice.kind === "error"
              ? XCircle
              : Info;

        return (
          <div
            key={notice.id}
            className={`toast-notice toast-${notice.kind}`}
          >
            <Icon size={18} />

            <p className="flex-1 text-xs font-semibold leading-5">
              {notice.message}
            </p>

            <button
              onClick={() =>
                setNotices((items) =>
                  items.filter((item) => item.id !== notice.id)
                )
              }
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
