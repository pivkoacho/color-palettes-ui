import { describe, it, expect } from "vitest";
import {
  validateHex,
  parseColors,
  parseTags,
  buildPalettePayload,
} from "../src/validators.js";

describe("validators", () => {
  it("принимает корректный hex", () => {
    expect(validateHex("#a1b2c3")).toBe("#A1B2C3");
  });

  it("отклоняет некорректный hex", () => {
    expect(() => validateHex("red")).toThrow();
    expect(() => validateHex("#GGG")).toThrow();
  });

  it("парсит список цветов без дублей", () => {
    expect(parseColors("#111111, #222222")).toEqual(["#111111", "#222222"]);
  });

  it("запрещает дубликаты цветов", () => {
    expect(() => parseColors("#111111, #111111")).toThrow();
  });

  it("парсит теги", () => {
    expect(parseTags("Warm, cool, WARM")).toEqual(["warm", "cool"]);
  });

  it("собирает payload палитры", () => {
    const body = buildPalettePayload({
      name: "Test",
      author: "Me",
      description: "d",
      tags: "a, b",
      colors: "#FF0000, #00FF00",
    });
    expect(body.name).toBe("Test");
    expect(body.colors).toHaveLength(2);
    expect(body.tags).toEqual(["a", "b"]);
  });

  it("требует название и автора", () => {
    expect(() =>
      buildPalettePayload({ name: "", author: "x", colors: "#FFFFFF" })
    ).toThrow();
  });
});
