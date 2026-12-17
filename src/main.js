import "./styles.css";
import {
  loadServerUrl,
  saveServerUrl,
  normalizeServerUrl,
} from "./storage.js";
import {
  checkHealth,
  listPalettes,
  getPalette,
  createPalette,
  createDemo,
  likePalette,
  deletePalette,
} from "./api.js";
import { buildPalettePayload } from "./validators.js";

const serverInput = document.getElementById("server-url");
const statusEl = document.getElementById("server-status");
const mainUi = document.getElementById("main-ui");
const listEl = document.getElementById("list");
const searchEl = document.getElementById("search");

let baseUrl = "";

function setStatus(text, ok) {
  statusEl.textContent = text;
  statusEl.className = "status " + (ok === true ? "ok" : ok === false ? "err" : "");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

function renderPalette(p) {
  const colors = p.colors || [];
  const swatches = colors
    .map(
      (c) =>
        `<div class="swatch" style="background:${escapeHtml(c.hex)}" title="${escapeHtml(c.hex)}"></div>`
    )
    .join("");
  const tags = (p.tags || [])
    .map((t) => `<span>${escapeHtml(t)}</span>`)
    .join("");

  return `
    <article class="palette" data-id="${p.id}">
      <div class="swatches">${swatches || '<div class="swatch" style="background:#ccc"></div>'}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <div class="meta">
        Автор: ${escapeHtml(p.author)} · цветов: ${colors.length || p.color_count || 0} · лайков: ${p.likes || 0}
      </div>
      ${p.description ? `<p>${escapeHtml(p.description)}</p>` : ""}
      <div class="tags">${tags}</div>
      <div class="actions">
        <button type="button" data-action="like">Лайк</button>
        <button type="button" data-action="delete" class="danger">Удалить</button>
      </div>
    </article>
  `;
}

async function refreshList() {
  if (!baseUrl) return;
  listEl.textContent = "Загрузка...";
  try {
    const items = await listPalettes(baseUrl, searchEl.value.trim());
    if (!items.length) {
      listEl.innerHTML = "<p>Палитр пока нет.</p>";
      return;
    }
    const detailed = await Promise.all(
      items.map((item) => getPalette(baseUrl, item.id))
    );
    listEl.innerHTML = detailed.map(renderPalette).join("");
  } catch (err) {
    listEl.innerHTML = `<p class="status err">${escapeHtml(err.message)}</p>`;
  }
}

async function connect() {
  try {
    const normalized = normalizeServerUrl(serverInput.value);
    await checkHealth(normalized);
    baseUrl = saveServerUrl(normalized);
    serverInput.value = baseUrl;
    setStatus("Подключено: " + baseUrl, true);
    mainUi.classList.remove("hidden");
    await refreshList();
  } catch (err) {
    setStatus(err.message, false);
    mainUi.classList.add("hidden");
  }
}

document.getElementById("btn-connect").addEventListener("click", connect);

document.getElementById("btn-demo").addEventListener("click", async () => {
  try {
    await createDemo(baseUrl);
    await refreshList();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("btn-refresh").addEventListener("click", () => {
  refreshList();
});

let searchTimer;
searchEl.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(refreshList, 350);
});

document.getElementById("form-create").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    const payload = buildPalettePayload({
      name: form.name.value,
      author: form.author.value,
      description: form.description.value,
      tags: form.tags.value,
      colors: form.colors.value,
    });
    await createPalette(baseUrl, payload);
    form.reset();
    await refreshList();
  } catch (err) {
    alert(err.message);
  }
});

listEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest(".palette");
  const id = card.dataset.id;
  const action = btn.dataset.action;
  try {
    if (action === "like") {
      const updated = await likePalette(baseUrl, id);
      card.outerHTML = renderPalette(updated);
    } else if (action === "delete") {
      if (!confirm("Удалить палитру?")) return;
      await deletePalette(baseUrl, id);
      card.remove();
    }
  } catch (err) {
    alert(err.message);
  }
});

// автоподключение, если адрес уже сохранён
const saved = loadServerUrl();
if (saved) {
  serverInput.value = saved;
  connect();
}
