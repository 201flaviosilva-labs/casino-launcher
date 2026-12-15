import { describe, expect, it } from "vitest";
import type { GameDefinition } from "./games/registry.ts";
import { findPlayableGame, gameIdFromPath, normalizeBase, pathForGame } from "./routing.ts";

const REMOTE = { name: "x", entry: "http://127.0.0.1:1/remoteEntry.js" };
const GAMES: GameDefinition[] = [
  { id: "blackjack", name: "Blackjack", description: "", accent: "#000", status: "available", remote: REMOTE },
  { id: "poker", name: "Poker", description: "", accent: "#000", status: "coming-soon", remote: REMOTE },
  { id: "keno", name: "Keno", description: "", accent: "#000", status: "available" },
];

describe("normalizeBase", () => {
  it.each([
    ["/", "/"],
    ["", "/"],
    ["casino-launcher", "/casino-launcher/"],
    ["/casino-launcher", "/casino-launcher/"],
    ["/casino-launcher/", "/casino-launcher/"],
    ["//a/b//", "/a/b/"],
  ])("%j -> %j", (input, expected) => {
    expect(normalizeBase(input)).toBe(expected);
  });
});

describe("gameIdFromPath", () => {
  it.each([
    ["/blackjack", "/", "blackjack"],
    ["/blackjack/", "/", "blackjack"],
    ["/BlackJack", "/", "blackjack"],
    ["/casino-launcher/blackjack", "/casino-launcher/", "blackjack"],
    ["/casino-launcher/blackjack/", "/casino-launcher/", "blackjack"],
    ["/jogo%20novo", "/", "jogo novo"],
  ])("%s com base %s -> %s", (path, base, expected) => {
    expect(gameIdFromPath(path, base)).toBe(expected);
  });

  it.each([
    ["/", "/"],
    ["", "/"],
    ["/casino-launcher/", "/casino-launcher/"],
    ["/casino-launcher", "/casino-launcher/"],
    ["/blackjack/extra", "/"],
    ["/blackjack", "/casino-launcher/"],
    ["/%E0%A4%A", "/"],
  ])("%s com base %s -> lobby", (path, base) => {
    expect(gameIdFromPath(path, base)).toBeNull();
  });
});

describe("pathForGame", () => {
  it("dá o sub-path do jogo", () => {
    expect(pathForGame("blackjack", "/")).toBe("/blackjack");
    expect(pathForGame("blackjack", "/casino-launcher/")).toBe("/casino-launcher/blackjack");
  });

  it("dá o prefixo para o lobby", () => {
    expect(pathForGame(null, "/")).toBe("/");
    expect(pathForGame(null, "/casino-launcher/")).toBe("/casino-launcher/");
  });

  it("é o inverso de gameIdFromPath", () => {
    for (const base of ["/", "/casino-launcher/"]) {
      for (const id of ["blackjack", "jogo novo"]) {
        expect(gameIdFromPath(pathForGame(id, base), base)).toBe(id);
      }
    }
  });
});

describe("findPlayableGame", () => {
  it("encontra um jogo disponível com remote", () => {
    expect(findPlayableGame("blackjack", GAMES)?.name).toBe("Blackjack");
  });

  it.each([
    [null, "lobby"],
    ["roleta", "id desconhecido"],
    ["poker", "em breve"],
    ["keno", "sem remote"],
  ] as [string | null, string][])("%s (%s) -> null", (id) => {
    expect(findPlayableGame(id, GAMES)).toBeNull();
  });
});