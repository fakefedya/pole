import { parseAggregateEvent, type AggregateEvent } from "../lib/aggregate-contract";

const MAX_BYTES = 512;
const reply = (status: number) => new Response(null, {
  status, headers: { "Cache-Control": "no-store" },
});

const readLimitedJson = async (request: Request): Promise<unknown> => {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  let bytes = 0;
  let text = "";
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Body timeout")), 2000);
    });
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), deadline]);
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw new Error("Body too large");
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    clearTimeout(timer);
    void reader.cancel().catch(() => {});
  }
};

type Dependencies = {
  enabled: boolean;
  origin: string;
  acquire: () => (() => void) | null;
  increment: (event: AggregateEvent) => Promise<void>;
};

export const handleAggregateRequest = async (request: Request, deps: Dependencies) => {
  if (!deps.enabled) return reply(404);
  const { origin } = deps;
  const fetchSite = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== origin || (fetchSite && fetchSite !== "same-origin")) return reply(403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return reply(415);
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return reply(413);
  const release = deps.acquire();
  if (!release) return reply(429);
  try {
    let input: unknown;
    try { input = await readLimitedJson(request); } catch { return reply(400); }
    const event = parseAggregateEvent(input);
    if (!event) return reply(400);
    try {
      await deps.increment(event);
      return reply(204);
    } catch {
      // Do not log request content or identifiers. Dashboard errors are isolated too.
      return reply(503);
    }
  } finally { release(); }
};
