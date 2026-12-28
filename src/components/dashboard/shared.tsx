"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Inbox, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { titleCase } from "@/lib/api";

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow text-olive">{eyebrow}</p>
        <h1 className="page-title mt-2">{title}</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const key = (status || "").toLowerCase();
  const style = [
    "approved",
    "delivered",
    "completed",
    "confirmed",
    "active",
    "paid",
  ].includes(key)
    ? "status-success"
    : ["pending", "shipped", "unpaid"].includes(key)
      ? "status-warning"
      : ["rejected", "cancelled", "suspended", "banned", "failed", "refunded"].includes(key)
        ? "status-danger"
        : "status-neutral";
  return <span className={`status-pill ${style}`}>{titleCase(status)}</span>;
}

export function TableFrame({
  children,
  empty,
  loading,
  count,
}: {
  children: React.ReactNode;
  empty: string;
  loading: boolean;
  count: number;
}) {
  return (
    <div className="table-card">
      <div className="table-scroll">
        <table className="data-table">{children}</table>
        {loading && (
          <div className="space-y-3 p-5" aria-label="Loading table data">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex items-center gap-4 border-b border-ink/[0.06] pb-3 last:border-b-0 last:pb-0"
              >
                <div className="h-4 w-1/4 animate-pulse rounded-md bg-sand" />
                <div className="h-4 w-1/5 animate-pulse rounded-md bg-sand" />
                <div className="h-4 w-1/6 animate-pulse rounded-md bg-sand" />
                <div className="ml-auto h-6 w-20 animate-pulse rounded-full bg-sand" />
              </div>
            ))}
          </div>
        )}
        {!loading && count === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="mb-3 grid size-11 place-items-center rounded-2xl bg-sand text-muted-foreground">
              <Inbox size={20} />
            </span>
            <p className="max-w-sm text-sm font-medium text-muted-foreground">
              {empty}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="form-label">
      {label}
      {children}
    </label>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 transition-colors hover:bg-sand"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = true,
  busy = false,
  inputLabel,
  inputPlaceholder,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  inputLabel?: string;
  inputPlaceholder?: string;
  onCancel: () => void;
  onConfirm: (inputValue: string) => void;
}) {
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (!open) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) onCancel();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="confirm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) onCancel();
          }}
        >
          <motion.div
            key="confirm-panel"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-2xl ${
                  destructive
                    ? "bg-[#f9e6e3] text-[#a84238]"
                    : "bg-lime/45 text-forest"
                }`}
              >
                <AlertTriangle size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <h3
                  id="confirm-dialog-title"
                  className="font-heading text-lg font-extrabold tracking-tight text-ink"
                >
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                  {description}
                </p>
              </div>
            </div>

            {inputLabel && (
              <label className="form-label mt-5">
                {inputLabel}
                <textarea
                  rows={3}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={inputPlaceholder}
                  className="form-control min-h-[84px]"
                />
              </label>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setInputValue("");
                  onCancel();
                }}
                className="h-10 rounded-full border-ink/15 px-5 text-xs font-bold"
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                disabled={busy}
                onClick={() => {
                  const val = inputValue;
                  setInputValue("");
                  onConfirm(val);
                }}
                className={`h-10 rounded-full px-5 text-xs font-bold ${
                  destructive
                    ? "bg-[#b43c36] text-white hover:bg-[#992f2a]"
                    : "btn-dark"
                }`}
              >
                {busy && <LoaderCircle size={14} className="mr-1.5 animate-spin" />}
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
