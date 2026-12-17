import "server-only";

// Global per-process bound. No IP, fingerprint, session or visitor key.
// A saturated collector drops analytics rather than competing with business traffic.
let tokens = 30;
let lastRefill = Date.now();
let inFlight = 0;

export const acquireAggregateSlot = (): (() => void) | null => {
  const now = Date.now();
  tokens = Math.min(30, tokens + Math.max(0, now - lastRefill) * 0.01);
  lastRefill = now;
  if (tokens < 1 || inFlight >= 2) return null;
  tokens -= 1;
  inFlight += 1;
  return () => { inFlight -= 1; };
};
