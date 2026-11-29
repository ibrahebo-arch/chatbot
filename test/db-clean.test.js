// Every database value is cleaned of half emojis (lone surrogates) and NUL characters – Postgres refused them and
// every self-learning cycle stopped from 2026-11-23 ("invalid input syntax for type json").
const test = require("node:test");
const assert = require("node:assert/strict");
const { cleanParam } = require("../db");

test("half an emoji and NUL never reach Postgres; other values are untouched", () => {
  const bad = "trend \ud83d cut" + String.fromCharCode(0) + "end";
  const [s, obj, arr, n, nul, vec, date] = [bad, { news: [bad], traffic: 5 }, [bad, "ok"], 7, null, new Float32Array([1, 2]), new Date(0)].map(cleanParam);
  assert.ok(s.isWellFormed() && !s.includes(String.fromCharCode(0)));
  assert.ok(JSON.parse(JSON.stringify(obj)).news[0].isWellFormed(), "inside JSON objects too");
  assert.equal(obj.traffic, 5);
  assert.ok(Array.isArray(arr) && arr[1] === "ok", "arrays stay arrays (text[] columns)");
  assert.equal(n, 7); assert.equal(nul, null);
  assert.ok(vec instanceof Float32Array, "vectors are left alone");
  assert.ok(date instanceof Date);
  assert.equal(cleanParam("plain عربي 😀"), "plain عربي 😀", "whole emojis and Arabic stay");
});
