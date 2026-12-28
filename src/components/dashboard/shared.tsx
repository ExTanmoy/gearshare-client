"use client";

import { LoaderCircle, X } from "lucide-react";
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
          <div className="p-10 text-center text-xs text-muted-foreground">
            <LoaderCircle className="mr-2 inline animate-spin" size={15} />
            Loading data…
          </div>
        )}
        {!loading && count === 0 && (
          <div className="px-6 py-14 text-center text-sm text-muted-foreground">
            {empty}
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
  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-paper p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full border border-ink/10"
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
