import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

declare const process: {
  cwd: () => string;
  env: Record<string, string | undefined>;
};

// TODO(security): `style-src 'unsafe-inline'` is scoped to allow GSAP inline transforms/styles
// and CSS custom property transitions. Production deploys should enforce these headers via CDN/edge
// (see public/_headers and vercel.json) and may migrate to strict nonces if inline styles are eliminated.
const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https:",
].join('; ');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const MAX_DEV_BODY_BYTES = 4096;
const SERVER_ENV_KEYS = [
  'RESEND_API_KEY',
  'RESEND_SEGMENT_ID',
  'RESEND_FROM_EMAIL',
  'ALLOWED_ORIGIN',
] as const;

interface NodeLikeRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  destroy: () => void;
}

function localWaitlistApiPlugin(mode: string): Plugin {
  return {
    name: 'gani-local-waitlist-api',
    configureServer(server) {
      // Load server-only env vars from .env into process.env for local `npm run dev`
      // without exposing them to the client bundle.
      const env = loadEnv(mode, process.cwd(), '');
      for (const key of SERVER_ENV_KEYS) {
        if (!process.env[key] && env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use('/api/waitlist', (rawReq, res, next) => {
        const req = rawReq as unknown as NodeLikeRequest;
        const method = (req.method ?? 'GET').toUpperCase();
        if (method !== 'POST' && method !== 'GET') {
          next();
          return;
        }

        const run = async () => {
          const chunks: Uint8Array[] = [];
          let totalBytes = 0;

          if (method === 'POST') {
            await new Promise<void>((resolve, reject) => {
              req.on('data', (rawChunk: unknown) => {
                const chunk = rawChunk as Uint8Array;
                totalBytes += chunk.byteLength;
                if (totalBytes > MAX_DEV_BODY_BYTES) {
                  req.destroy();
                  resolve();
                  return;
                }
                chunks.push(chunk);
              });
              req.on('end', () => resolve());
              req.on('error', (err: unknown) => reject(err));
            });
          }

          if (totalBytes > MAX_DEV_BODY_BYTES) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: false, message: 'Invalid request body.' }));
            return;
          }

          const merged = new Uint8Array(totalBytes);
          let offset = 0;
          for (const chunk of chunks) {
            merged.set(chunk, offset);
            offset += chunk.byteLength;
          }

          const host = typeof req.headers.host === 'string' ? req.headers.host : '127.0.0.1:5173';
          const requestUrl = `http://${host}/api/waitlist`;
          const headers = new Headers();
          for (const [headerName, headerValue] of Object.entries(req.headers)) {
            if (typeof headerValue === 'string') {
              headers.set(headerName, headerValue);
            } else if (Array.isArray(headerValue)) {
              headers.set(headerName, headerValue.join(', '));
            }
          }

          const webRequest = new Request(requestUrl, {
            method,
            headers,
            body: method === 'POST' ? merged : undefined,
          });

          const mod = (await server.ssrLoadModule('/api/waitlist.ts')) as {
            POST: (r: Request) => Promise<Response>;
            GET: () => Promise<Response>;
          };

          const webResponse =
            method === 'POST' ? await mod.POST(webRequest) : await mod.GET();

          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          const bodyText = await webResponse.text();
          res.end(bodyText);
        };

        run().catch(() => {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, message: 'Internal server error.' }));
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localWaitlistApiPlugin(mode)],
  server: {
    host: '127.0.0.1',
    port: 5173,
    headers: SECURITY_HEADERS,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    headers: {
      ...SECURITY_HEADERS,
      'Content-Security-Policy': CSP_HEADER,
    },
  },
}));
