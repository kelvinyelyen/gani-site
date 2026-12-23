// Ambient declaration so this Vercel Function typechecks cleanly without requiring @types/node.
declare const process: {
  env: Record<string, string | undefined>;
};

type WaitlistPlatform = 'ios' | 'android' | 'both';

const ALLOWED_PLATFORMS = new Set<WaitlistPlatform>(['ios', 'android', 'both']);
const PLATFORM_LABELS: Record<WaitlistPlatform, string> = {
  ios: 'iOS',
  android: 'Android',
  both: 'Both',
};
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,189}\.[a-zA-Z]{2,24}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_BODY_BYTES = 4096;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RESEND_PACING_MS = 550;
const RESEND_RETRY_429_MS = 650;

// TODO(security): In-memory rate limiting protects individual warm instances only.
// For multi-instance / distributed production traffic, enable Vercel WAF Rate Limiting
// or back this check with Upstash Redis.
const ipRequests = new Map<string, number[]>();
let propertiesEnsured = false;

const SECURITY_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: SECURITY_HEADERS,
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function resendFetch(url: string, init: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status !== 429) {
    return response;
  }
  await sleep(RESEND_RETRY_429_MS);
  return fetch(url, init);
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipRequests.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequests.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipRequests.set(ip, recent);

  // Prevent unbounded memory growth across warm invocations.
  if (ipRequests.size > 2000) {
    for (const [key, timestamps] of ipRequests.entries()) {
      const alive = timestamps.filter((ts) => ts > windowStart);
      if (alive.length === 0) {
        ipRequests.delete(key);
      } else {
        ipRequests.set(key, alive);
      }
    }
  }

  return false;
}

function isOriginAllowed(request: Request): boolean {
  const originHeader = request.headers.get('origin');
  if (!originHeader) return true;

  let originHost: string;
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedOrigin = (process.env.ALLOWED_ORIGIN ?? '').trim();
  if (allowedOrigin) {
    try {
      if (originHost === new URL(allowedOrigin).host.toLowerCase()) {
        return true;
      }
    } catch {
      return false;
    }
  }

  const requestHost = (request.headers.get('host') ?? '').trim().toLowerCase();
  return requestHost.length > 0 && originHost === requestHost;
}

function sanitizeBook(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function buildProperties(
  platform: WaitlistPlatform,
  currentBook: string,
): Record<string, string> {
  const properties: Record<string, string> = {
    platform,
  };
  if (currentBook.length > 0) {
    properties.currently_reading = currentBook;
  }
  return properties;
}

async function ensureContactProperties(apiKey: string, force = false): Promise<void> {
  if (propertiesEnsured && !force) return;

  const existingKeys = new Set<string>();
  const listRes = await resendFetch('https://api.resend.com/contact-properties', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
  });

  if (listRes.ok) {
    try {
      const data = (await listRes.json()) as {
        data?: Array<{ key?: unknown }>;
      };
      if (Array.isArray(data.data)) {
        for (const item of data.data) {
          if (typeof item.key === 'string') {
            existingKeys.add(item.key);
          }
        }
      }
    } catch {
      // Proceed to attempt creation of missing keys below.
    }
  }

  const definitions: Array<Record<string, string>> = [
    { key: 'platform', type: 'string', fallback_value: 'both' },
    { key: 'currently_reading', type: 'string' },
  ];

  let allReady = true;
  for (const def of definitions) {
    if (existingKeys.has(def.key)) continue;

    // Respect Resend's 2 req/sec API limit when creating missing properties.
    await sleep(RESEND_PACING_MS);

    const createRes = await resendFetch('https://api.resend.com/contact-properties', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(def),
    });

    // 409 / 422 usually indicates the property already exists.
    if (!createRes.ok && createRes.status !== 409 && createRes.status !== 422) {
      allReady = false;
    }
  }

  if (allReady) {
    propertiesEnsured = true;
  }
}

async function createResendContact(
  apiKey: string,
  payload: {
    email: string;
    platformLabel: string;
    currentBook: string;
    properties: Record<string, string>;
    segmentId: string;
  },
): Promise<Response> {
  // Mirror platform & book into first_name / last_name so they show directly
  // in Resend's main Contacts table alongside custom properties & CSV exports.
  const body: Record<string, unknown> = {
    email: payload.email,
    first_name: payload.platformLabel,
    unsubscribed: false,
    properties: payload.properties,
  };

  if (payload.currentBook.length > 0) {
    body.last_name = payload.currentBook;
  }

  if (payload.segmentId && UUID_PATTERN.test(payload.segmentId)) {
    body.segments = [{ id: payload.segmentId }];
  }

  return resendFetch('https://api.resend.com/contacts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

async function updateResendContact(
  apiKey: string,
  payload: {
    email: string;
    platformLabel: string;
    currentBook: string;
    properties: Record<string, string>;
  },
): Promise<Response> {
  const body: Record<string, unknown> = {
    first_name: payload.platformLabel,
    unsubscribed: false,
    properties: payload.properties,
  };

  if (payload.currentBook.length > 0) {
    body.last_name = payload.currentBook;
  }

  return resendFetch(
    `https://api.resend.com/contacts/${encodeURIComponent(payload.email)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  );
}

async function sendWelcomeEmail(
  apiKey: string,
  fromEmail: string,
  toEmail: string,
  currentBook: string,
): Promise<void> {
  const bookNote = currentBook
    ? `\n\nWe saw you're currently reading "${currentBook}". Good pick.`
    : '';

  const text = `You're on the Gánì waitlist.\n\nWe'll email you as soon as early access opens.${bookNote}\n\nGánì`;

  await resendFetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: "You're on the Gánì waitlist",
      text,
    }),
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!isOriginAllowed(request)) {
    return jsonResponse({ ok: false, message: 'Forbidden origin.' }, 403);
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return jsonResponse(
      { ok: false, message: 'Too many attempts. Please wait a minute and try again.' },
      429,
    );
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ ok: false, message: 'Invalid request format.' }, 415);
  }

  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  if (!apiKey) {
    return jsonResponse(
      { ok: false, message: 'Waitlist service is not configured yet.' },
      503,
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ ok: false, message: 'Invalid request body.' }, 400);
  }

  if (rawBody.length === 0 || new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, message: 'Invalid request body.' }, 400);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, message: 'Invalid JSON payload.' }, 400);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return jsonResponse({ ok: false, message: 'Invalid request payload.' }, 400);
  }

  const record = parsed as Record<string, unknown>;
  const rawEmail = typeof record.email === 'string' ? record.email.trim().toLowerCase() : '';
  if (
    rawEmail.length === 0 ||
    rawEmail.length > 254 ||
    rawEmail.includes('..') ||
    !EMAIL_PATTERN.test(rawEmail)
  ) {
    return jsonResponse({ ok: false, message: 'Please enter a valid email address.' }, 400);
  }

  const rawPlatform =
    record.platform === undefined ? 'both' : String(record.platform).trim().toLowerCase();
  if (!ALLOWED_PLATFORMS.has(rawPlatform as WaitlistPlatform)) {
    return jsonResponse({ ok: false, message: 'Invalid platform selection.' }, 400);
  }
  const platform = rawPlatform as WaitlistPlatform;
  const platformLabel = PLATFORM_LABELS[platform];

  const currentBook = sanitizeBook(record.currentBook);
  const properties = buildProperties(platform, currentBook);
  const segmentId = (process.env.RESEND_SEGMENT_ID ?? '').trim();
  const fromEmail = (process.env.RESEND_FROM_EMAIL ?? '').trim();

  try {
    // Ensure custom properties exist in Resend BEFORE creating the contact.
    await ensureContactProperties(apiKey);
    await sleep(RESEND_PACING_MS);

    let res = await createResendContact(apiKey, {
      email: rawEmail,
      platformLabel,
      currentBook,
      properties,
      segmentId,
    });

    // Resend returns 422 (or 409) when the contact already exists, or 400/422 if a property is missing.
    if (res.status === 409 || res.status === 422) {
      await sleep(RESEND_PACING_MS);
      const updateRes = await updateResendContact(apiKey, {
        email: rawEmail,
        platformLabel,
        currentBook,
        properties,
      });

      if (updateRes.ok) {
        return jsonResponse(
          {
            ok: true,
            status: currentBook.length > 0 ? 'subscribed' : 'duplicate',
            message: 'This email is already on the waitlist. Your preferences are saved.',
          },
          200,
        );
      }

      if (res.status === 409) {
        return jsonResponse(
          {
            ok: true,
            status: 'duplicate',
            message: 'This email is already on the waitlist.',
          },
          200,
        );
      }

      // If PATCH failed after a 422, force property sync and retry POST once.
      await ensureContactProperties(apiKey, true);
      await sleep(RESEND_PACING_MS);
      res = await createResendContact(apiKey, {
        email: rawEmail,
        platformLabel,
        currentBook,
        properties,
        segmentId,
      });
    } else if (res.status === 400) {
      await ensureContactProperties(apiKey, true);
      await sleep(RESEND_PACING_MS);
      res = await createResendContact(apiKey, {
        email: rawEmail,
        platformLabel,
        currentBook,
        properties,
        segmentId,
      });
    }

    if (!res.ok) {
      return jsonResponse(
        { ok: false, message: 'Unable to save your spot right now. Please try again.' },
        502,
      );
    }

    // Best-effort welcome email when a verified sender address is configured.
    if (fromEmail) {
      try {
        await sleep(RESEND_PACING_MS);
        await sendWelcomeEmail(apiKey, fromEmail, rawEmail, currentBook);
      } catch {
        // Keep the signup successful even if the welcome email fails.
      }
    }

    return jsonResponse({ ok: true, status: 'subscribed' }, 201);
  } catch {
    return jsonResponse(
      { ok: false, message: 'Network error while saving your spot. Please try again.' },
      502,
    );
  }
}

function methodNotAllowed(): Response {
  return new Response(
    JSON.stringify({ ok: false, message: 'Method not allowed.' }),
    {
      status: 405,
      headers: {
        ...SECURITY_HEADERS,
        Allow: 'POST',
      },
    },
  );
}

export async function GET(): Promise<Response> {
  return methodNotAllowed();
}
