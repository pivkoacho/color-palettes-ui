/** Работа с localStorage: адрес сервера API */

const STORAGE_KEY = "color_palettes_api_base";

/**
 * Нормализует введённый адрес к виду http://host:port (без слэша в конце).
 * @param {string} raw
 * @returns {string}
 */
export function normalizeServerUrl(raw) {
  let url = String(raw || "").trim();
  if (!url) {
    throw new Error("Адрес сервера не может быть пустым");
  }
  if (!/^https?:\/\//i.test(url)) {
    url = "http://" + url;
  }
  // убрать завершающий слэш
  url = url.replace(/\/+$/, "");
  try {
    // проверка, что это валидный URL
    // eslint-disable-next-line no-new
    new URL(url);
  } catch {
    throw new Error("Некорректный адрес сервера");
  }
  return url;
}

export function saveServerUrl(url) {
  const normalized = normalizeServerUrl(url);
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}

export function loadServerUrl() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

export function clearServerUrl() {
  localStorage.removeItem(STORAGE_KEY);
}
