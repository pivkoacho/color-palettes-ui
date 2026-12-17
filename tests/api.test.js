import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiRequest, checkHealth, listPalettes } from "../src/api.js";

describe("api", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("checkHealth вызывает GET /health", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      text: async () => JSON.stringify({ status: "ok" }),
    });

    const data = await checkHealth("http://localhost:8000");
    expect(data.status).toBe("ok");
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/health",
      expect.objectContaining({ headers: expect.any(Object) })
    );
  });

  it("listPalettes добавляет search", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      ok: true,
      text: async () => "[]",
    });

    await listPalettes("http://localhost:8000", "sunset");
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:8000/api/palettes?search=sunset",
      expect.any(Object)
    );
  });

  it("apiRequest обрабатывает 204", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 204,
      ok: true,
      text: async () => "",
    });
    const result = await apiRequest("http://localhost:8000", "/x", {
      method: "DELETE",
    });
    expect(result).toBeNull();
  });

  it("apiRequest пробрасывает ошибку сервера", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 404,
      ok: false,
      text: async () => JSON.stringify({ detail: "not found" }),
    });
    await expect(
      apiRequest("http://localhost:8000", "/missing")
    ).rejects.toThrow("not found");
  });
});
