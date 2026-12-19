import { describe, expect, it } from "vitest";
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
