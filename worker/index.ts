/**
 * OpenTab Cloudflare Worker Entrypoint (Zero-R2 Free-Tier Compatible)
 *
 * - Serves the Vite SPA, Web Workers, AudioWorklets, .woff2, .gp, and lightweight soundbanks
 *   (`sonivox.sf2`, `manifest.json`, licenses) directly from Workers Static Assets (`env.ASSETS`).
 * - Streams large (>10 MB) MIT-licensed SoundFont soundbanks (e.g. `/soundfont/MuseScore_General.sf3`,
 *   38.1 MB, excluded from Static Assets due to the 25 MiB per-file limit) from:
 *     1. Optional Cloudflare R2 (`env.SOUNDFONTS`) when bound, OR
 *     2. A strict allowlist of verified official open-source upstream mirrors, streamed directly
 *        (`response.body`, zero Worker-memory buffering) with Cloudflare Edge Cache
 *        (`cf: { cacheEverything: true, cacheTtl: 31536000 }`), `HEAD`, and HTTP `Range` support.
 */

import { getRouteSeo, rewriteHtmlForSeo } from './seo';

interface WorkerEnv {
  ASSETS: Fetcher;
  SOUNDFONTS?: R2Bucket;
  CF_WEB_ANALYTICS_TOKEN?: string;
}

const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const SOUNDFONT_PREFIX = '/soundfont/';

/**
 * Strict allowlist of verified MIT-licensed upstream mirrors for large SoundFont files.
 * Never an open proxy — only explicitly listed keys are ever fetched upstream.
 */
const UPSTREAM_SOUNDFONT_MIRRORS: Readonly<Record<string, readonly string[]>> = {
  'soundfont/MuseScore_General.sf3': [
    'https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf3',
    'https://ftp-chi.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf3',
  ],
};

function isSafeSoundFontKey(pathname: string): string | null {
  if (!pathname.startsWith(SOUNDFONT_PREFIX)) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname).replace(/^\/+/, '');
  } catch {
    return null;
  }
  if (!decoded || decoded.includes('..') || decoded.includes('\\')) return null;
  if (!/^soundfont\/[A-Za-z0-9._-]+$/.test(decoded)) return null;
  return decoded;
}

function buildR2SoundFontHeaders(
  object: Pick<R2Object, 'httpEtag' | 'size' | 'httpMetadata'>,
  extra?: Record<string, string>,
): Headers {
  const headers = new Headers();
  headers.set('Content-Type', object.httpMetadata?.contentType || 'application/octet-stream');
  headers.set('ETag', object.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
  headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-OpenTab-SoundFont-Source', 'r2');
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      headers.set(k, v);
    }
  }
  return headers;
}

async function tryServeFromOptionalR2(
  request: Request,
  bucket: R2Bucket,
  key: string,
): Promise<Response | null> {
  const ifNoneMatch = request.headers.get('if-none-match');
  if (request.method === 'HEAD') {
    const headObj = await bucket.head(key);
    if (!headObj) return null;
    const headers = buildR2SoundFontHeaders(headObj, {
      'Content-Length': String(headObj.size),
    });
    if (ifNoneMatch && ifNoneMatch === headObj.httpEtag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(null, { status: 200, headers });
  }

  const rangeHeader = request.headers.get('range');
  const object = rangeHeader
    ? await bucket.get(key, { range: request.headers })
    : await bucket.get(key);
  if (!object) return null;

  if (ifNoneMatch && ifNoneMatch === object.httpEtag && !rangeHeader) {
    return new Response(null, { status: 304, headers: buildR2SoundFontHeaders(object) });
  }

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
    const headers = buildR2SoundFontHeaders(object, {
      'Content-Range': `bytes ${start}-${end}/${object.size}`,
      'Content-Length': String(contentLength),
    });
    return new Response(object.body, { status: 206, headers });
  }

  const headers = buildR2SoundFontHeaders(object, {
    'Content-Length': String(object.size),
  });
  return new Response(object.body, { status: 200, headers });
}

async function streamFromAllowlistedUpstream(
  request: Request,
  key: string,
  mirrors: readonly string[],
): Promise<Response> {
  const upstreamHeaders = new Headers();
  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    upstreamHeaders.set('Range', rangeHeader);
  }
  const ifNoneMatch = request.headers.get('if-none-match');
  if (ifNoneMatch && !rangeHeader) {
    upstreamHeaders.set('If-None-Match', ifNoneMatch);
  }

  let lastStatus = 502;

  for (const upstreamUrl of mirrors) {
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        method: request.method,
        headers: upstreamHeaders,
        redirect: 'follow',
        cf: {
          cacheEverything: true,
          cacheTtl: 31536000,
        },
      });

      if (
        upstreamRes.status === 200 ||
        upstreamRes.status === 206 ||
        upstreamRes.status === 304
      ) {
        const headers = new Headers();
        headers.set('Content-Type', 'application/octet-stream');
        headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
        headers.set('Accept-Ranges', upstreamRes.headers.get('accept-ranges') || 'bytes');
        headers.set('Cross-Origin-Resource-Policy', 'same-origin');
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('X-OpenTab-SoundFont-Source', 'upstream-edge-cache');

        const passthroughHeaders = [
          'content-length',
          'content-range',
          'etag',
          'last-modified',
        ] as const;
        for (const name of passthroughHeaders) {
          const val = upstreamRes.headers.get(name);
          if (val) headers.set(name, val);
        }

        if (request.method === 'HEAD' || upstreamRes.status === 304) {
          // Cancel any unused body stream cleanly before returning header-only response
          await upstreamRes.body?.cancel();
          return new Response(null, { status: upstreamRes.status, headers });
        }

        // Stream directly without buffering 38 MB in Worker memory
        return new Response(upstreamRes.body, {
          status: upstreamRes.status,
          headers,
        });
      }

      lastStatus = upstreamRes.status;
      await upstreamRes.body?.cancel();
      console.warn(
        JSON.stringify({ event: 'soundfont_mirror_status', key, upstreamUrl, status: lastStatus }),
      );
    } catch (err) {
      console.warn(
        JSON.stringify({
          event: 'soundfont_mirror_error',
          key,
          upstreamUrl,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
  }

  return new Response(
    JSON.stringify({
      error: 'SoundFont upstream mirror is temporarily unavailable. Use Sonivox Lite or retry later.',
      key,
      upstreamStatus: lastStatus,
    }),
    {
      status: 502,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    },
  );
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
  // Avoid returning SPA HTML fallback by checking content-type !== text/html.
  // Also preserve 304 Not Modified responses when the browser revalidates cached Static Assets.
  const assetRes = await env.ASSETS.fetch(request);
  const assetType = assetRes.headers.get('content-type') || '';
  if (assetRes.status === 304) {
    return assetRes;
  }
  if (assetRes.ok && !assetType.includes('text/html')) {
    if (key.endsWith('.sf2') || key.endsWith('.sf3')) {
      const headers = new Headers(assetRes.headers);
      headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
      headers.set('Accept-Ranges', 'bytes');
      headers.set('X-OpenTab-SoundFont-Source', 'static-assets');
      return new Response(request.method === 'HEAD' ? null : assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }
    return assetRes;
  }

  // 2. Optionally check R2 if the operator explicitly bound env.SOUNDFONTS
  if (env.SOUNDFONTS) {
    const r2Response = await tryServeFromOptionalR2(request, env.SOUNDFONTS, key);
    if (r2Response) return r2Response;
  }

  // 3. Stream allowlisted open-source SoundFont from official upstream mirrors via Edge Cache
  const mirrors = UPSTREAM_SOUNDFONT_MIRRORS[key];
  if (!mirrors || mirrors.length === 0) {
    return new Response(JSON.stringify({ error: 'SoundFont not found', key }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return streamFromAllowlistedUpstream(request, key, mirrors);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/google319d94c7f02c2811.html') {
      return new Response('google-site-verification: google319d94c7f02c2811.html', {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }
    if (url.pathname.startsWith(SOUNDFONT_PREFIX)) {
      return handleSoundFontRequest(request, env, url);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (request.method === 'GET' && assetResponse.status === 200) {
      const contentType = assetResponse.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        const seo = getRouteSeo(url.pathname);
        let htmlResponse = seo ? rewriteHtmlForSeo(assetResponse, seo) : assetResponse;
        const analyticsToken = env.CF_WEB_ANALYTICS_TOKEN?.trim();
        if (analyticsToken && /^[A-Za-z0-9_-]{8,128}$/.test(analyticsToken)) {
          const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${analyticsToken}"}'></script>`;
          htmlResponse = new HTMLRewriter()
            .on('head', {
              element(el) {
                el.append(beacon, { html: true });
              },
            })
            .transform(htmlResponse);
        }
        return htmlResponse;
      }
    }
    return assetResponse;
  },
} satisfies ExportedHandler<WorkerEnv>;
