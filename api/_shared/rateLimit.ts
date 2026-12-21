import type { IncomingMessage } from 'node:http';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, RateLimitBucket>();

export function getClientIp(req: IncomingMessage | { headers?: Record<string, unknown>; ip?: string; socket?: { remoteAddress?: string } }): string {
  const headers = req?.headers || {};
  const xff = headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  if (Array.isArray(xff) && typeof xff[0] === 'string' && xff[0].trim()) {
    return xff[0].split(',')[0].trim();
  }
  const xri = headers['x-real-ip'];
  if (typeof xri === 'string' && xri.trim()) {
    return xri.trim();
  }
  const reqWithIp = req as { ip?: string; socket?: { remoteAddress?: string } };
  if (typeof reqWithIp.ip === 'string' && reqWithIp.ip.trim()) {
    return reqWithIp.ip.trim();
  }
  if (typeof reqWithIp.socket?.remoteAddress === 'string' && reqWithIp.socket.remoteAddress.trim()) {
    return reqWithIp.socket.remoteAddress.trim();
  }
  return 'unknown';
}

export function checkRateLimit(
  key: string,
  limit = 8,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetInSeconds: number } {
  const now = Date.now();

  if (buckets.size > 500) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) {
        buckets.delete(k);
      }
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetInSeconds: Math.ceil(windowMs / 1000)
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
  };
}
