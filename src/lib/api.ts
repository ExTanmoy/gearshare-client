import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:9000"
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  isNetworkError: boolean;
  isAuthError: boolean;

  constructor(
    message: string,
    {
      status = 0,
      isNetworkError = false,
      isAuthError = false,
    }: { status?: number; isNetworkError?: boolean; isAuthError?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isNetworkError = isNetworkError;
    this.isAuthError = isAuthError;
  }
}

type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  authenticated?: boolean;
};

export async function apiFetch<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const { authenticated = true, body, headers, ...requestOptions } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (authenticated) {
    let tokenData: { token?: string } | null = null;
    let tokenError: { status?: number; message?: string } | null = null;
    try {
      const res = await authClient.token();
      tokenData = res.data ?? null;
      tokenError = (res.error as { status?: number; message?: string } | null) ?? null;
    } catch {
      throw new ApiError(
        "Unable to reach the authentication service. Please check your connection and try again.",
        { status: 0, isNetworkError: true },
      );
    }

    if (tokenError || !tokenData?.token) {
      const isAuth =
        tokenError?.status === 401 ||
        tokenError?.status === 403 ||
        !tokenError?.status;
      throw new ApiError(
        isAuth
          ? "Your session expired. Please sign in again."
          : tokenError?.message || "Could not verify your session right now.",
        {
          status: tokenError?.status || 401,
          isAuthError: isAuth,
          isNetworkError: !isAuth,
        },
      );
    }
    requestHeaders.set("Authorization", `Bearer ${tokenData.token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${normalizedPath}`, {
      ...requestOptions,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Network error: unable to reach the GearShare API. Please try again.",
      { status: 0, isNetworkError: true },
    );
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      result.message || "Something went wrong. Please try again.",
      {
        status: response.status,
        isAuthError: response.status === 401,
      },
    );
  }
  return result as T;
}

export function formatMoney(value: number | string) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatDate(value?: string | Date) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

export function titleCase(value: string) {
  return value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
