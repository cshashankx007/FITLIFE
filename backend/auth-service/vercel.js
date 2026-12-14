const { createAuthRuntime } = require("./server");

function createVercelHandler(createRuntime = createAuthRuntime) {
  let runtimePromise;

  return async function handler(request, response) {
    if (!runtimePromise) {
      runtimePromise = createRuntime().catch((error) => {
        runtimePromise = undefined;
        throw error;
      });
    }

    const { app } = await runtimePromise;
    return app(request, response);
  };
}

module.exports = createVercelHandler();
module.exports.createVercelHandler = createVercelHandler;
