import "server-only";

const DEFAULT_API_URL = "https://www.campdavidventuresltd.co.ke/api";
const DEFAULT_IMAGE_BASE = "https://www.campdavidventuresltd.co.ke/storage/";
const REQUEST_TIMEOUT_MS = 12000;
export const SERVICE_UNAVAILABLE_MESSAGE = "Our shop and account service is temporarily unavailable. Please try again shortly or contact us for help.";

// Thin fetch wrapper around the CampDavid Laravel API. This backend returns
// HTTP 200 even on business-logic failure (branch on data.success, a string
// "1"/"0", not on HTTP status) and can throw a raw non-JSON 500 on at least
// one known route (user-signin with an unknown phone) — so every response is
// parsed defensively and normalized into { ok, status, data }.
export async function campdavidFetch(path, { method = "POST", body, token, revalidate } = {}) {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const fetchOptions = {
    method,
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };
  if (revalidate !== undefined) {
    fetchOptions.next = { revalidate };
  } else {
    fetchOptions.cache = "no-store";
  }

  const apiUrl = (process.env.CAMPDAVID_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
  let res;
  let data;
  try {
    res = await fetch(`${apiUrl}${path}`, fetchOptions);
    // Keep body consumption inside the deadline/error handling too.
    data = await res.json();
  } catch (err) {
    const code = err.name === "TimeoutError" || err.name === "AbortError"
      ? "TIMEOUT"
      : res ? "INVALID_RESPONSE" : "CONNECTION_FAILED";
    // Log the operation and failure type, never credentials or customer data.
    console.error("[CampDavid] Request failed", { path, status: res?.status || 0, code, cause: err.cause?.code });
    return { ok: false, status: res?.status || 0, data: null, error: SERVICE_UNAVAILABLE_MESSAGE, code };
  }

  return { ok: res.ok, status: res.status, data };
}

export function toImageUrl(photo) {
  if (!photo) return null;
  if (/^https:\/\//i.test(photo)) return photo;
  const base = process.env.CAMPDAVID_IMAGE_BASE || DEFAULT_IMAGE_BASE;
  return `${base.replace(/\/+$/, "")}/${String(photo).replace(/^\/+/, "")}`;
}
