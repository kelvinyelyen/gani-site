export type WaitlistPlatform = 'ios' | 'android' | 'both';

export interface WaitlistPayload {
  email: string;
  platform: WaitlistPlatform;
  currentBook?: string;
}

export interface WaitlistResult {
  ok: boolean;
  status: 'subscribed' | 'duplicate' | 'error';
  maskedEmail?: string;
  message?: string;
}

const ALLOWED_PLATFORMS = new Set<WaitlistPlatform>(['ios', 'android', 'both']);
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,189}\.[a-zA-Z]{2,24}$/;
const SESSION_HASH_KEY = 'gani_wl_hashes';

const memorySubmittedHashes = new Set<string>();

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateEmail(raw: string): boolean {
  const normalized = normalizeEmail(raw);
  if (normalized.length === 0 || normalized.length > 254) return false;
  if (normalized.includes('..')) return false;
  return EMAIL_PATTERN.test(normalized);
}

export function sanitizeBookInput(raw: string): string {
  // Strip control characters and collapse excessive whitespace; React JSX escapes on render.
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function maskEmail(raw: string): string {
  const normalized = normalizeEmail(raw);
  const atIndex = normalized.indexOf('@');
  if (atIndex <= 0) return '***';
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex + 1);
  const visible = local.slice(0, 1);
  return `${visible}***@${domain}`;
}

async function hashEmail(email: string): Promise<string> {
  const normalized = normalizeEmail(email);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback non-cryptographic hash solely for in-session duplicate guard if subtle crypto is unavailable.
  let acc = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    acc ^= normalized.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  return `fb-${(acc >>> 0).toString(16)}`;
}

function loadSessionHashes(): Set<string> {
  const hashes = new Set<string>(memorySubmittedHashes);
  try {
    const stored = window.sessionStorage.getItem(SESSION_HASH_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string') {
            hashes.add(item);
          }
        }
      }
    }
  } catch {
    // Ignore storage access errors.
  }
  return hashes;
}

function persistSessionHash(hash: string): void {
  memorySubmittedHashes.add(hash);
  try {
    const existing = loadSessionHashes();
    existing.add(hash);
    window.sessionStorage.setItem(SESSION_HASH_KEY, JSON.stringify(Array.from(existing)));
  } catch {
    // Ignore storage write errors.
  }
}

export async function submitWaitlist(payload: WaitlistPayload): Promise<WaitlistResult> {
  const email = normalizeEmail(payload.email);
  if (!validateEmail(email)) {
    return {
      ok: false,
      status: 'error',
      message: 'Please enter a valid email address.',
    };
  }

  const platform: WaitlistPlatform = ALLOWED_PLATFORMS.has(payload.platform)
    ? payload.platform
    : 'both';
  const currentBook = payload.currentBook ? sanitizeBookInput(payload.currentBook) : '';
  const maskedEmail = maskEmail(email);

  const emailHash = await hashEmail(email);
  const existingHashes = loadSessionHashes();
  if (existingHashes.has(emailHash)) {
    return {
      ok: true,
      status: 'duplicate',
      maskedEmail,
      message: 'This address is already on the waitlist for this session.',
    };
  }

  const configuredEndpoint = (import.meta.env.VITE_WAITLIST_ENDPOINT ?? '').trim();
  const endpoint = configuredEndpoint.length > 0 ? configuredEndpoint : '/api/waitlist';

  if (endpoint.length > 0) {
    // Allow same-origin relative API paths (/api/...) or strict HTTPS URLs only.
    const isSameOriginPath = /^\/api\/[a-zA-Z0-9/_-]+$/.test(endpoint);
    let targetUrl = endpoint;

    if (!isSameOriginPath) {
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(endpoint);
      } catch {
        return {
          ok: false,
          status: 'error',
          message: 'Unable to submit right now. Please try again later.',
        };
      }

      if (parsedUrl.protocol !== 'https:') {
        return {
          ok: false,
          status: 'error',
          message: 'Unable to submit right now. Please try again later.',
        };
      }

      targetUrl = parsedUrl.toString();
    }

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email,
          platform,
          currentBook: currentBook || '',
        }),
      });

      // Only fall back to the local mock during dev when no API key / server route is active.
      if (
        import.meta.env.DEV &&
        configuredEndpoint.length === 0 &&
        (response.status === 503 || response.status === 404)
      ) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, 600);
        });
        persistSessionHash(emailHash);
        return {
          ok: true,
          status: 'subscribed',
          maskedEmail,
        };
      }

      let data: { ok?: boolean; status?: string; message?: string } | null = null;
      try {
        data = (await response.json()) as {
          ok?: boolean;
          status?: string;
          message?: string;
        };
      } catch {
        data = null;
      }

      if (!response.ok) {
        return {
          ok: false,
          status: 'error',
          message:
            data?.message || 'Unable to reserve your spot right now. Please try again.',
        };
      }

      persistSessionHash(emailHash);

      if (data?.status === 'duplicate') {
        return {
          ok: true,
          status: 'duplicate',
          maskedEmail,
          message: data.message || 'This address is already on the waitlist.',
        };
      }

      return {
        ok: true,
        status: 'subscribed',
        maskedEmail,
      };
    } catch {
      return {
        ok: false,
        status: 'error',
        message: 'Network error while joining the waitlist. Please try again.',
      };
    }
  }

  // Local mock fallback when no VITE_WAITLIST_ENDPOINT is configured.
  await new Promise((resolve) => {
    window.setTimeout(resolve, 600);
  });

  persistSessionHash(emailHash);
  return {
    ok: true,
    status: 'subscribed',
    maskedEmail,
  };
}

