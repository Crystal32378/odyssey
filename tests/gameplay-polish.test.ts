import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ISLANDS } from "../lib/journey.ts";
import { SHORE_BEARINGS } from "../lib/shore-bearings.ts";

test("all fourteen shores offer two different, editable starting points", () => {
  assert.deepEqual(Object.keys(SHORE_BEARINGS), ISLANDS.map(({ id }) => id));
  for (const [first, second] of Object.values(SHORE_BEARINGS)) {
    assert.ok(first.trim() && second.trim());
    assert.notEqual(first, second);
  }
});

test("the harbor opens calm and source/reveal stays on the next shore", () => {
  const page = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const harbor = readFileSync(new URL("../app/harbor-watch.tsx", import.meta.url), "utf8");
  assert.match(page, /islandId === "laestrygonians" \? "\/islands\/harbor-approach.jpg"/);
  assert.match(page, /island.id === "circe" && <HarborAftermath/);
  assert.match(harbor, /The painting follows Homer’s telling, not a replay of your decision/);
  assert.ok(readFileSync(new URL("../public/islands/harbor-approach.jpg", import.meta.url)).length > 0);
});
