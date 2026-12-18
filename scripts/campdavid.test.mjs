import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { campdavidFetch, SERVICE_UNAVAILABLE_MESSAGE, toImageUrl } from "../lib/campdavid/client.js";
import { CatalogUnavailableError, getCategoryProducts, getProductDetails } from "../lib/campdavid/catalog.js";

const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.CAMPDAVID_API_URL;
const originalImageBase = process.env.CAMPDAVID_IMAGE_BASE;
let calls;

beforeEach(() => {
  calls = [];
  process.env.CAMPDAVID_API_URL = "https://retail.example/api/";
  process.env.CAMPDAVID_IMAGE_BASE = "https://retail.example/storage/";
  globalThis.fetch = async (...args) => {
    calls.push(args);
    return Response.json([]);
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of [["CAMPDAVID_API_URL", originalApiUrl], ["CAMPDAVID_IMAGE_BASE", originalImageBase]]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("uses a valid default endpoint when the hosting API setting is absent", async () => {
  delete process.env.CAMPDAVID_API_URL;
  await campdavidFetch("/categories");
  assert.equal(calls[0][0], "https://www.campdavidventuresltd.co.ke/api/categories");
});

test("joins the configured URL and bounds authenticated requests without caching", async () => {
  await campdavidFetch("/user-signin", { body: { phone: "test", password: "test" }, token: "test-token" });
  const [url, options] = calls[0];
  assert.equal(url, "https://retail.example/api/user-signin");
  assert.equal(options.headers.Authorization, "Bearer test-token");
  assert.equal(options.cache, "no-store");
  assert.ok(options.signal instanceof AbortSignal);
  assert.equal(options.method, "POST");
});

test("does not retry a failed account mutation", async () => {
  let count = 0;
  globalThis.fetch = async () => { count++; throw new TypeError("fetch failed"); };
  const result = await campdavidFetch("/user-signup", { body: {} });
  assert.equal(count, 1);
  assert.equal(result.ok, false);
  assert.equal(result.code, "CONNECTION_FAILED");
  assert.equal(result.error, SERVICE_UNAVAILABLE_MESSAGE);
});

test("returns a usable error when a request times out", async () => {
  globalThis.fetch = async () => { throw new DOMException("deadline reached", "TimeoutError"); };
  const result = await campdavidFetch("/categories");
  assert.equal(result.code, "TIMEOUT");
  assert.equal(result.data, null);
});

test("handles HTML backend errors without exposing the response body", async () => {
  globalThis.fetch = async () => new Response("<html>Internal database details</html>", { status: 500 });
  const result = await campdavidFetch("/user-signin");
  assert.equal(result.status, 500);
  assert.equal(result.code, "INVALID_RESPONSE");
  assert.equal(result.error, SERVICE_UNAVAILABLE_MESSAGE);
});

test("keeps validation failures available to the account caller", async () => {
  globalThis.fetch = async () => Response.json({ success: "0", message: "Phone already exists" }, { status: 422 });
  const result = await campdavidFetch("/user-signup");
  assert.equal(result.ok, false);
  assert.equal(result.data.message, "Phone already exists");
});

test("distinguishes a successful empty catalogue from an outage or malformed data", async () => {
  assert.deepEqual(await getCategoryProducts(), []);
  globalThis.fetch = async () => Response.json({ message: "Unavailable" }, { status: 503 });
  await assert.rejects(getCategoryProducts(), CatalogUnavailableError);
  globalThis.fetch = async () => Response.json({ unexpected: true });
  await assert.rejects(getCategoryProducts(), CatalogUnavailableError);
});

test("checkout price checks bypass cached catalogue prices", async () => {
  await getCategoryProducts("all");
  await getCategoryProducts("all", { fresh: true });
  assert.equal(calls[0][1].next.revalidate, 60);
  assert.equal(calls[1][1].cache, "no-store");
  assert.equal(calls[1][1].next, undefined);
});

test("product outages do not become false product-not-found results", async () => {
  globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
  await assert.rejects(getProductDetails(10), CatalogUnavailableError);
  globalThis.fetch = async () => Response.json({ success: "0" });
  assert.equal(await getProductDetails(10), null);
  globalThis.fetch = async () => Response.json({}, { status: 404 });
  assert.equal(await getProductDetails(10), null);
});

test("normalizes product images without duplicating URLs or slashes", async () => {
  assert.equal(toImageUrl("/products/beef.jpg"), "https://retail.example/storage/products/beef.jpg");
  assert.equal(toImageUrl("https://retail.example/storage/beef.jpg"), "https://retail.example/storage/beef.jpg");
  assert.equal(toImageUrl(null), null);
  globalThis.fetch = async () => Response.json({ success: "1", product: { id: 10, name: "Ribeye", photo: "products/beef.jpg" } });
  const product = await getProductDetails(10);
  assert.equal(product.id, 10);
  assert.equal(product.imageUrl, "https://retail.example/storage/products/beef.jpg");
});
