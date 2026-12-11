type ToastKind = "success" | "error" | "info";

function send(kind: ToastKind, message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("gearshare:toast", { detail: { kind, message } }),
  );
}

export const toast = {
  success: (message: string) => send("success", message),
  error: (message: string) => send("error", message),
  info: (message: string) => send("info", message),
};
