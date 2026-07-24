import { describe, expect, it } from "vitest";
import { matchesName, normalizeSearchText } from "./normalize-search";

describe("normalizeSearchText", () => {
  it("ignora caixa, acentuação e espaços excedentes", () => {
    expect(normalizeSearchText("  PÃO   DOURADO  ")).toBe("pao dourado");
  });
});

describe("matchesName", () => {
  it("aceita correspondência parcial sem acentuação", () => {
    expect(matchesName("Geleia de Morango", "geléia")).toBe(true);
  });

  it("rejeita nomes que não contêm a consulta", () => {
    expect(matchesName("Chave do Calabouço", "mascote")).toBe(false);
  });
});
