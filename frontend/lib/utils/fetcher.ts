export class FetchError extends Error {
  info?: unknown;
  status?: number;

  constructor(message: string, status?: number, info?: unknown) {
    super(message);
    this.name = "FetchError";
    this.status = status;
    this.info = info;
  }
}

export async function fetcher<T = any>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, init);

  if (!res.ok) {
    // Session expiry handling: automatically redirect to login when unauthenticated
    if (res.status === 401 && typeof window !== "undefined") {
      if (!window.location.pathname.startsWith("/login")) {
        const callback = encodeURIComponent(window.location.pathname);
        window.location.href = `/login?error=SessionExpired&callbackUrl=${callback}`;
      }
    }

    let errorData: any = null;
    try {
      errorData = await res.json();
    } catch {
      errorData = { error: res.statusText || "Request failed" };
    }

    const message =
      errorData?.error || errorData?.message || `Request failed with status ${res.status}`;
    const error = new FetchError(message, res.status, errorData);
    throw error;
  }

  return res.json();
}

export default fetcher;
