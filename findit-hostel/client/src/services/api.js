// One place that talks to the backend. The login cookie is sent automatically.
// body may be a plain object (sent as JSON) or a FormData object (file uploads,
// in which case the browser sets the multipart boundary itself).
export async function api(path, { method = "GET", body } = {}) {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: isForm || !body ? {} : { "Content-Type": "application/json" },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      credentials: "include",
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
