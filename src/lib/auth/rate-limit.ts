/**
 * Simple in-memory brute-force protection for the login form.
 *
 * - A user ID is locked for LOCK_MS after MAX_PER_USER failed attempts.
 * - An IP address is locked after MAX_PER_IP failed attempts (any user ID).
 * - A successful login clears that user ID's counter.
 *
 * State lives in the Node.js process, so it resets on restart and is per
 * process. That is fine for a single PM2 process; if you ever run several
 * instances, move this to a shared store (e.g. Redis) or add Nginx limit_req.
 */

const WINDOW_MS = 15 * 60 * 1000; // count failures over 15 minutes
const LOCK_MS = 15 * 60 * 1000; // lock for 15 minutes
const MAX_PER_USER = 5;
const MAX_PER_IP = 20;

type Entry = { count: number; first: number; lockedUntil: number };
const store = new Map<string, Entry>();

function get(key: string, now: number): Entry {
  const e = store.get(key);
  if (!e || (now - e.first > WINDOW_MS && e.lockedUntil < now)) {
    const fresh = { count: 0, first: now, lockedUntil: 0 };
    store.set(key, fresh);
    return fresh;
  }
  return e;
}

/** True when this user ID or IP is currently locked out. */
export function isLoginLocked(userId: string, ip: string | null): boolean {
  const now = Date.now();
  const keys = [`u:${userId}`, ...(ip ? [`ip:${ip}`] : [])];
  return keys.some((k) => (store.get(k)?.lockedUntil ?? 0) > now);
}

export function recordLoginFailure(userId: string, ip: string | null) {
  const now = Date.now();
  const bump = (key: string, max: number) => {
    const e = get(key, now);
    e.count += 1;
    if (e.count >= max) e.lockedUntil = now + LOCK_MS;
  };
  bump(`u:${userId}`, MAX_PER_USER);
  if (ip) bump(`ip:${ip}`, MAX_PER_IP);
  // Keep memory bounded.
  if (store.size > 5000) {
    for (const [k, e] of store) if (now - e.first > WINDOW_MS && e.lockedUntil < now) store.delete(k);
  }
}

export function recordLoginSuccess(userId: string) {
  store.delete(`u:${userId}`);
}

/** Client IP as forwarded by Nginx (X-Forwarded-For / X-Real-IP). */
export function clientIp(request: Request | undefined): string | null {
  const h = request?.headers;
  if (!h) return null;
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || null;
  return h.get("x-real-ip");
}
