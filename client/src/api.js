const BASE = import.meta.env.VITE_API_URL.trim().replace(/\/+$/, "");
const KEY = "contextai_session";

export const getSessionId = () => sessionStorage.getItem(KEY);
export const setSessionId = (id) =>
  id ? sessionStorage.setItem(KEY, id) : sessionStorage.removeItem(KEY);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const sid = getSessionId();
  if (sid) headers["X-Session-Id"] = sid;

  const url = `${BASE}/api${path}`;
  let res;
  try {
    res = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError(`Can't reach the server (${url}).`, 0);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data?.detail;
    const message = Array.isArray(detail)
      ? detail.map((d) => d.msg).join(", ")
      : detail || `Request failed (${res.status})`;
    throw new ApiError(`${message} [${res.status} ${url}]`, res.status);
  }
  return data;
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const api = {
  auth: (apiKey, model) => request("/auth", json({ api_key: apiKey, model })),
  session: () => request("/session"),
  logout: () => request("/session", { method: "DELETE" }),
  upload: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request("/documents", { method: "POST", body: form });
  },
  removePdf: () => request("/documents", { method: "DELETE" }),
  chat: (question) => request("/chat", json({ question })),
};
