import type { ApiRequest } from './monthly-feed.ts';

export interface ThumbnailResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ThumbnailResponse;
  send?: (body: Buffer) => void;
  end?: (body?: Buffer | string) => void;
  json: (body: unknown) => void;
}

const ALLOWED_THUMBNAIL_HOSTS = new Set<string>([
  'www.them.us',
  'media.them.us',
  'www.out.com',
  'lgbtqnation-wp.b-cdn.net',
  'www.lgbtqnation.com',
  'www.thepinknews.com',
  'cdn.pinknews.co.uk',
  'www.autostraddle.com',
  'storage.ghost.io',
  'www.gaytimes.com',
  'www.gaytimes.co.uk',
]);

const BLOCKED_PATH_PATTERNS: readonly RegExp[] = [
  /1x1/i,
  /pixel/i,
  /spacer/i,
  /favicon/i,
  /avatar/i,
  /logo/i,
  /badge/i,
  /\.svg(?:\?|$)/i,
  /\bnsfw\b/i,
  /\bnude\b/i,
  /nudity/i,
  /\bporn/i,
  /onlyfans/i,
  /fansly/i,
];

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function validateAndNormalizeThumbnailUrl(rawUrl: string): string | null {
  if (!rawUrl || rawUrl.length > 1000) return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== '443') return null;

  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_THUMBNAIL_HOSTS.has(hostname)) return null;

  // Repair feeds (e.g., PinkNews) that duplicate the hostname inside pathname
  const bareHost = hostname.replace(/^www\./, '');
  const lowerPath = parsed.pathname.toLowerCase();
  for (const prefix of [`/${hostname}/`, `/www.${bareHost}/`, `/${bareHost}/`]) {
    if (lowerPath.startsWith(prefix)) {
      parsed.pathname = parsed.pathname.slice(prefix.length - 1);
      break;
    }
  }

  const target = `${parsed.pathname} ${parsed.search}`;
  if (BLOCKED_PATH_PATTERNS.some((p) => p.test(target))) {
    return null;
  }

  return parsed.toString();
}

export default async function handler(req: ApiRequest, res: ThumbnailResponse): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawParam = Array.isArray(req.query?.url) ? req.query?.url[0] : req.query?.url;
  const safeUrl = rawParam ? validateAndNormalizeThumbnailUrl(rawParam) : null;

  if (!safeUrl) {
    res.status(400).json({ error: 'Invalid or disallowed thumbnail URL' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    // Disallow arbitrary cross-host redirects to prevent SSRF bypasses
    let currentUrl = safeUrl;
    let upstream: Response | null = null;

    for (let hop = 0; hop < 2; hop += 1) {
      const response = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': 'TransThrive/1.0 (+https://transthrive.example)',
          Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8',
        },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) break;
        const resolved = new URL(location, currentUrl).toString();
        const validatedRedirect = validateAndNormalizeThumbnailUrl(resolved);
        if (!validatedRedirect) {
          res.status(403).json({ error: 'Disallowed image redirect target' });
          return;
        }
        currentUrl = validatedRedirect;
        continue;
      }

      upstream = response;
      break;
    }

    if (!upstream || !upstream.ok) {
      res.status(404).json({ error: 'Thumbnail unavailable' });
      return;
    }

    const contentType = (upstream.headers.get('content-type') ?? '').toLowerCase();
    if (!contentType.startsWith('image/') || contentType.includes('svg')) {
      res.status(415).json({ error: 'Unsupported thumbnail media type' });
      return;
    }

    const contentLength = Number.parseInt(upstream.headers.get('content-length') ?? '0', 10);
    if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES) {
      res.status(413).json({ error: 'Thumbnail exceeds maximum allowed size' });
      return;
    }

    const arrayBuffer = await upstream.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      res.status(413).json({ error: 'Invalid thumbnail payload size' });
      return;
    }

    const buffer = Buffer.from(arrayBuffer);
    res.setHeader('Content-Type', contentType.split(';')[0].trim());
    res.setHeader('Cache-Control', 'public, s-maxage=604800, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const statusRes = res.status(200);
    if (statusRes.send) {
      statusRes.send(buffer);
    } else if (statusRes.end) {
      statusRes.end(buffer);
    } else {
      res.json({ error: 'Binary response not supported' });
    }
  } catch {
    res.status(502).json({ error: 'Unable to retrieve thumbnail' });
  } finally {
    clearTimeout(timeout);
  }
}
