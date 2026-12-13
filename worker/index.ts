/**
 * OpenTab Cloudflare Worker Entrypoint
 *
 * - Serves the Vite SPA, Web Workers, AudioWorklets, .woff2, .gp, and lightweight soundbanks
 *   via Workers Static Assets (`env.ASSETS`).
 * - Streams large (>10 MB) SoundFont soundbanks (e.g. `/soundfont/MuseScore_General.sf3`, 38 MB)
 *   directly from Cloudflare R2 (`env.SOUNDFONTS`) with full `HEAD`, HTTP `Range` (`206`),
 *   `ETag`, and immutable edge/browser caching headers.
 */

interface WorkerEnv {
  ASSETS: Fetcher;
  SOUNDFONTS?: R2Bucket;
}

const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const SOUNDFONT_PREFIX = '/soundfont/';

function isSafeSoundFontKey(pathname: string): string | null {
  if (!pathname.startsWith(SOUNDFONT_PREFIX)) return null;
  const decoded = decodeURIComponent(pathname).replace(/^\/+/, '');
  if (!decoded || decoded.includes('..') || decoded.includes('\\')) return null;
  if (!/^soundfont\/[A-Za-z0-9._-]+$/.test(decoded)) return null;
  return decoded;
}

function buildSoundFontHeaders(
  object: Pick<R2Object, 'httpEtag' | 'size' | 'httpMetadata'>,
  extra?: Record<string, string>,
): Headers {
  const headers = new Headers();
  headers.set(
    'Content-Type',
    object.httpMetadata?.contentType || 'application/octet-stream',
  );
  headers.set('ETag', object.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      headers.set(k, v);
    }
  }
  return headers;
}

async function handleSoundFontRequest(
  request: Request,
  env: WorkerEnv,
  url: URL,
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    });
  }

  const key = isSafeSoundFontKey(url.pathname);
  if (!key) {
    return new Response(JSON.stringify({ error: 'Invalid soundfont path' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 1. Check Workers Static Assets first for lightweight bundled banks (sonivox.sf2, manifest.json)
  // Avoid triggering SPA HTML fallback by verifying the response is not text/html.
  const assetRes = await env.ASSETS.fetch(request);
  const assetType = assetRes.headers.get('content-type') || '';
  if (assetRes.ok && !assetType.includes('text/html')) {
    if (key.endsWith('.sf2') || key.endsWith('.sf3')) {
      const headers = new Headers(assetRes.headers);
      headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
      headers.set('Accept-Ranges', 'bytes');
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }
    return assetRes;
  }

  // 2. Stream large soundbanks (e.g., MuseScore_General.sf3) directly from Cloudflare R2
  if (!env.SOUNDFONTS) {
    console.error(JSON.stringify({ event: 'r2_binding_missing', key }));
    return new Response(
      JSON.stringify({ error: 'SoundFont R2 storage is not bound in this environment.' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  // Conditional ETag check
  const ifNoneMatch = request.headers.get('if-none-match');
  if (request.method === 'HEAD') {
    const headObj = await env.SOUNDFONTS.head(key);
    if (!headObj) {
      return new Response(JSON.stringify({ error: 'SoundFont not found', key }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const headers = buildSoundFontHeaders(headObj, {
      'Content-Length': String(headObj.size),
    });
    if (ifNoneMatch && ifNoneMatch === headObj.httpEtag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(null, { status: 200, headers });
  }

  const rangeHeader = request.headers.get('range');
  const object = rangeHeader
    ? await env.SOUNDFONTS.get(key, { range: request.headers })
    : await env.SOUNDFONTS.get(key);

  if (!object) {
    console.warn(JSON.stringify({ event: 'soundfont_not_found', key }));
    return new Response(JSON.stringify({ error: 'SoundFont not found', key }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (ifNoneMatch && ifNoneMatch === object.httpEtag && !rangeHeader) {
    const headers = buildSoundFontHeaders(object);
    return new Response(null, { status: 304, headers });
  }

  // Handle HTTP 206 Partial Content when Range request is honored by R2
  if (rangeHeader && object.range) {
    const r = object.range;
    let start = 0;
    let end = object.size - 1;
    if ('offset' in r && typeof r.offset === 'number') {
      start = r.offset;
      end =
        typeof r.length === 'number'
          ? Math.min(object.size - 1, start + r.length - 1)
          : object.size - 1;
    } else if ('suffix' in r && typeof r.suffix === 'number') {
      start = Math.max(0, object.size - r.suffix);
      end = object.size - 1;
    }
    const contentLength = Math.max(0, end - start + 1);
    const headers = buildSoundFontHeaders(object, {
      'Content-Range': `bytes ${start}-${end}/${object.size}`,
      'Content-Length': String(contentLength),
    });
    return new Response(object.body, { status: 206, headers });
  }

  const headers = buildSoundFontHeaders(object, {
    'Content-Length': String(object.size),
  });
  return new Response(object.body, { status: 200, headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith(SOUNDFONT_PREFIX)) {
      return handleSoundFontRequest(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
