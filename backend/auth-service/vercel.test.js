const assert = require("node:assert/strict");
const test = require("node:test");
const { createVercelHandler } = require("./vercel");

test("Vercel handler reuses its initialized auth runtime", async () => {
  let createRuntimeCalls = 0;
  const requests = [];
  const handler = createVercelHandler(async () => {
    createRuntimeCalls += 1;
    return {
      app: async (request) => {
        requests.push(request.url);
        return "handled";
      },
    };
  });

  assert.equal(await handler({ url: "/api/auth/csrf" }, {}), "handled");
  assert.equal(await handler({ url: "/api/auth/session" }, {}), "handled");
  assert.equal(createRuntimeCalls, 1);
  assert.deepEqual(requests, ["/api/auth/csrf", "/api/auth/session"]);
});

test("Vercel handler retries runtime initialization after a failure", async () => {
  let createRuntimeCalls = 0;
  const handler = createVercelHandler(async () => {
    createRuntimeCalls += 1;
    if (createRuntimeCalls === 1) {
      throw new Error("database unavailable");
    }
    return { app: async () => "handled" };
  });

  await assert.rejects(handler({}, {}), /database unavailable/);
  assert.equal(await handler({}, {}), "handled");
  assert.equal(createRuntimeCalls, 2);
});
