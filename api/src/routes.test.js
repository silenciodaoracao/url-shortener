import { describe, it, before, after } from "node:test";
import assert from "node:assert";

const API_URL = process.env.API_URL || "http://localhost:3001";

describe("URL Shortener API", () => {
  let createdCode;

  it("POST /api/shorten - should shorten a valid URL", async () => {
    const res = await fetch(`${API_URL}/api/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com" }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.ok(data.shortCode);
    assert.strictEqual(data.originalUrl, "https://example.com");
    createdCode = data.shortCode;
  });

  it("POST /api/shorten - should reject missing URL", async () => {
    const res = await fetch(`${API_URL}/api/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.strictEqual(res.status, 400);
  });

  it("POST /api/shorten - should reject invalid URL", async () => {
    const res = await fetch(`${API_URL}/api/shorten`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "not-a-url" }),
    });
    assert.strictEqual(res.status, 400);
  });

  it("GET /api/urls - should list URLs", async () => {
    const res = await fetch(`${API_URL}/api/urls`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);
  });

  it("GET /:code - should redirect", async () => {
    const res = await fetch(`${API_URL}/${createdCode}`, {
      redirect: "manual",
    });
    assert.strictEqual(res.status, 301);
    assert.strictEqual(res.headers.get("location"), "https://example.com");
  });

  it("GET /:code - should return 404 for unknown code", async () => {
    const res = await fetch(`${API_URL}/ZZZZZZZ`);
    assert.strictEqual(res.status, 404);
  });
});
