/** Клиентская валидация данных палитры */

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

/**
 * Проверяет один hex-цвет.
 * @param {string} hex
 * @returns {string} нормализованный #RRGGBB
 */
export function validateHex(hex) {
  const value = String(hex || "").trim();
  if (!HEX_RE.test(value)) {
    throw new Error(`Некорректный цвет: "${hex}". Нужен формат #RRGGBB`);
  }
  return value.toUpperCase();
}

/**
 * Разбирает строку цветов через запятую.
 * @param {string} raw
 * @returns {string[]}
 */
export function parseColors(raw) {
  const parts = String(raw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    throw new Error("Укажите хотя бы один цвет");
  }
  const colors = parts.map(validateHex);
  const unique = new Set(colors);
  if (unique.size !== colors.length) {
    throw new Error("В палитре не должно быть одинаковых цветов");
  }
  return colors;
}

/**
 * Разбирает теги через запятую.
 * @param {string} raw
 * @returns {string[]}
 */
export function parseTags(raw) {
  const seen = new Set();
  const result = [];
  String(raw || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .forEach((tag) => {
      if (!seen.has(tag)) {
        seen.add(tag);
        result.push(tag);
      }
    });
  return result;
}

/**
 * Собирает тело запроса на создание палитры.
 * @param {{ name: string, author: string, description?: string, tags?: string, colors: string }} form
 */
export function buildPalettePayload(form) {
  const name = String(form.name || "").trim();
  const author = String(form.author || "").trim();
  if (!name) throw new Error("Укажите название палитры");
  if (!author) throw new Error("Укажите автора");

  const colors = parseColors(form.colors).map((hex) => ({ hex }));
  const tags = parseTags(form.tags || "");

  return {
    name,
    author,
    description: String(form.description || "").trim(),
    tags,
    colors,
  };
}
