const TOKEN_KEY = "tunzamiti_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(status, data) {
    super(errorText(data));
    this.status = status;
    this.data = data || {};
  }
}

// Turns a Django REST error body into one readable sentence.
export function errorText(data) {
  if (!data) return "Something went wrong. Try again.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  const parts = Object.entries(data).map(([field, msgs]) => {
    const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
    return field === "non_field_errors" ? text : `${field.replace(/_/g, " ")}: ${text}`;
  });
  return parts.join(" ") || "Something went wrong. Try again.";
}

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Token ${token}`;

  let payload;
  if (form) {
    payload = form; // FormData: the browser sets the content type
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, { detail: "Cannot reach the server. Check that the backend is running." });
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const COUNTIES = [
  "Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado",
  "Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu",
  "Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru",
  "Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River",
  "Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot",
];

export const GROUP_TYPES = [
  ["school", "School"],
  ["church", "Church"],
  ["community", "Community group"],
  ["ngo", "NGO"],
  ["other", "Other"],
];

export const fmt = (n) => (n === null || n === undefined ? "–" : Number(n).toLocaleString("en-KE"));
export const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
export const pct = (n) => (n === null || n === undefined ? "–" : `${Number(n).toFixed(n % 1 ? 1 : 0)}%`);
