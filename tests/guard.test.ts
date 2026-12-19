import { describe, expect, it } from "vitest";
import { readJson } from "../lib/api";
import { memoryStore } from "../lib/memoryStore";

describe("abuse protection", () => {
  it("refuses LLM calls once the daily cap would be exceeded", async () => {
    const s = memoryStore();
    expect(await s.reserve(3, 5)).toBe(true);
    expect(await s.reserve(1.99, 5)).toBe(true);
    expect(await s.reserve(0.02, 5)).toBe(false);
  });

  it("rate limits per key within a window", async () => {
    const s = memoryStore();
    const results = await Promise.all(Array.from({ length: 6 }, () => s.hit("ip-a", 600, 5)));
    expect(results.filter(Boolean)).toHaveLength(5);
    expect(await s.hit("ip-b", 600, 5)).toBe(true);
  });
});

describe("readJson", () => {
  const req = (type: string) => new Request("http://x/api", { method: "POST", headers: { "content-type": type }, body: '{"a":1}' });
  it("rejects non-JSON content types so cross-site forms can't post", async () => {
    expect(await readJson(req("text/plain"))).toBeNull();
    expect(await readJson(req("application/json; charset=utf-8"))).toEqual({ a: 1 });
  });
});
