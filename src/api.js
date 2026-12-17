/** HTTP-клиент к REST API сервера палитр */

/**
 * @param {string} baseUrl
 * @param {string} path
 * @param {RequestInit} [options]
 */
export async function apiRequest(baseUrl, path, options = {}) {
  const url = `${baseUrl.replace(/\/+$/, "")}${path}`;
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 204) {
    return null;
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    if (data && typeof data.detail === "string") {
      message = data.detail;
    } else if (data && Array.isArray(data.detail)) {
      message = data.detail
        .map((d) => d.msg || JSON.stringify(d))
        .join("; ");
    }
    throw new Error(message);
  }

  return data;
}

export function checkHealth(baseUrl) {
  return apiRequest(baseUrl, "/health");
}

export function listPalettes(baseUrl, search = "") {
  const q = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiRequest(baseUrl, `/api/palettes${q}`);
}

export function getPalette(baseUrl, id) {
  return apiRequest(baseUrl, `/api/palettes/${id}`);
}

export function createPalette(baseUrl, body) {
  return apiRequest(baseUrl, "/api/palettes", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function createDemo(baseUrl) {
  return apiRequest(baseUrl, "/api/palettes/demo", { method: "POST" });
}

export function likePalette(baseUrl, id) {
  return apiRequest(baseUrl, `/api/palettes/${id}/like`, { method: "POST" });
}

export function deletePalette(baseUrl, id) {
  return apiRequest(baseUrl, `/api/palettes/${id}`, { method: "DELETE" });
}
