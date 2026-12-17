import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeServerUrl,
  saveServerUrl,
  loadServerUrl,
  clearServerUrl,
} from "../src/storage.js";

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("добавляет http:// если протокол не указан", () => {
    expect(normalizeServerUrl("localhost:8000")).toBe("http://localhost:8000");
  });

  it("убирает завершающий слэш", () => {
    expect(normalizeServerUrl("http://localhost:8000/")).toBe(
      "http://localhost:8000"
    );
  });

  it("сохраняет и читает адрес", () => {
    saveServerUrl("localhost:8000");
    expect(loadServerUrl()).toBe("http://localhost:8000");
  });

  it("очищает адрес", () => {
    saveServerUrl("http://127.0.0.1:8000");
    clearServerUrl();
    expect(loadServerUrl()).toBe("");
  });

  it("бросает ошибку на пустой адрес", () => {
    expect(() => normalizeServerUrl("  ")).toThrow();
  });
});
