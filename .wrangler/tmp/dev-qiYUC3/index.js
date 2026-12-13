var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker/index.ts
var IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
var SOUNDFONT_PREFIX = "/soundfont/";
function isSafeSoundFontKey(pathname) {
  if (!pathname.startsWith(SOUNDFONT_PREFIX)) return null;
  const decoded = decodeURIComponent(pathname).replace(/^\/+/, "");
  if (!decoded || decoded.includes("..") || decoded.includes("\\")) return null;
  if (!/^soundfont\/[A-Za-z0-9._-]+$/.test(decoded)) return null;
  return decoded;
}
__name(isSafeSoundFontKey, "isSafeSoundFontKey");
function buildSoundFontHeaders(object, extra) {
  const headers = new Headers();
  headers.set(
    "Content-Type",
    object.httpMetadata?.contentType || "application/octet-stream"
  );
  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", IMMUTABLE_CACHE_CONTROL);
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("X-Content-Type-Options", "nosniff");
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      headers.set(k, v);
    }
  }
  return headers;
}
__name(buildSoundFontHeaders, "buildSoundFontHeaders");
async function handleSoundFontRequest(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" }
    });
  }
  const key = isSafeSoundFontKey(url.pathname);
  if (!key) {
    return new Response(JSON.stringify({ error: "Invalid soundfont path" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  const assetRes = await env.ASSETS.fetch(request);
  const assetType = assetRes.headers.get("content-type") || "";
  if (assetRes.ok && !assetType.includes("text/html")) {
    if (key.endsWith(".sf2") || key.endsWith(".sf3")) {
      const headers2 = new Headers(assetRes.headers);
      headers2.set("Cache-Control", IMMUTABLE_CACHE_CONTROL);
      headers2.set("Accept-Ranges", "bytes");
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers: headers2
      });
    }
    return assetRes;
  }
  if (!env.SOUNDFONTS) {
    console.error(JSON.stringify({ event: "r2_binding_missing", key }));
    return new Response(
      JSON.stringify({ error: "SoundFont R2 storage is not bound in this environment." }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
  const ifNoneMatch = request.headers.get("if-none-match");
  if (request.method === "HEAD") {
    const headObj = await env.SOUNDFONTS.head(key);
    if (!headObj) {
      return new Response(JSON.stringify({ error: "SoundFont not found", key }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    const headers2 = buildSoundFontHeaders(headObj, {
      "Content-Length": String(headObj.size)
    });
    if (ifNoneMatch && ifNoneMatch === headObj.httpEtag) {
      return new Response(null, { status: 304, headers: headers2 });
    }
    return new Response(null, { status: 200, headers: headers2 });
  }
  const rangeHeader = request.headers.get("range");
  const object = rangeHeader ? await env.SOUNDFONTS.get(key, { range: request.headers }) : await env.SOUNDFONTS.get(key);
  if (!object) {
    console.warn(JSON.stringify({ event: "soundfont_not_found", key }));
    return new Response(JSON.stringify({ error: "SoundFont not found", key }), {
      status: 404,
      headers: { "Content-Type": "application/json" }
    });
  }
  if (ifNoneMatch && ifNoneMatch === object.httpEtag && !rangeHeader) {
    const headers2 = buildSoundFontHeaders(object);
    return new Response(null, { status: 304, headers: headers2 });
  }
  if (rangeHeader && object.range) {
    const r = object.range;
    let start = 0;
    let end = object.size - 1;
    if ("offset" in r && typeof r.offset === "number") {
      start = r.offset;
      end = typeof r.length === "number" ? Math.min(object.size - 1, start + r.length - 1) : object.size - 1;
    } else if ("suffix" in r && typeof r.suffix === "number") {
      start = Math.max(0, object.size - r.suffix);
      end = object.size - 1;
    }
    const contentLength = Math.max(0, end - start + 1);
    const headers2 = buildSoundFontHeaders(object, {
      "Content-Range": `bytes ${start}-${end}/${object.size}`,
      "Content-Length": String(contentLength)
    });
    return new Response(object.body, { status: 206, headers: headers2 });
  }
  const headers = buildSoundFontHeaders(object, {
    "Content-Length": String(object.size)
  });
  return new Response(object.body, { status: 200, headers });
}
__name(handleSoundFontRequest, "handleSoundFontRequest");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith(SOUNDFONT_PREFIX)) {
      return handleSoundFontRequest(request, env, url);
    }
    return env.ASSETS.fetch(request);
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-VLGnLw/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-VLGnLw/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
