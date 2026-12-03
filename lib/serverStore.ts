// Server-only: imported solely by API routes.
// Prefers Upstash REST (ideal for serverless) and falls back to a standard redis:// TCP client.
import { Redis } from "@upstash/redis";
import { createClient, type RedisClientType } from "redis";
import type { Video } from "./types";

const KEY = "creator-tracker:videos";

function pick(...names: string[]): string | undefined {
  for (const n of names) {
    const v = process.env[n];
    if (v) return v;
  }
  return undefined;
}

// Match variables by suffix, whatever prefix the host injects (KV_, STORAGE_, ...)
function bySuffix(suffix: string): string | undefined {
  for (const [k, v] of Object.entries(process.env)) {
    if (v && k.endsWith(suffix)) return v;
  }
  return undefined;
}

// --- 1) Upstash REST (HTTPS) ---
let restClient: Redis | null | undefined;
function getRest(): Redis | null {
  if (restClient !== undefined) return restClient;
  const url = pick("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL") || bySuffix("REST_API_URL");
  const token = pick("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN") || bySuffix("REST_API_TOKEN");
  restClient = url && token ? new Redis({ url, token }) : null;
  return restClient;
}

// --- 2) Standard redis:// connection (node-redis) ---
function getTcpUrl(): string | undefined {
  const named = pick("KV_REDIS_URL", "REDIS_URL", "KV_URL", "UPSTASH_REDIS_URL");
  if (named) return named;
  for (const v of Object.values(process.env)) {
    if (v && (v.startsWith("rediss://") || v.startsWith("redis://"))) return v;
  }
  return undefined;
}

let tcp: RedisClientType | null | undefined;
async function getTcp(): Promise<RedisClientType | null> {
  if (tcp === null) return null;
  const url = getTcpUrl();
  if (!url) {
    tcp = null;
    return null;
  }
  if (!tcp) {
    tcp = createClient({ url });
    tcp.on("error", () => {});
  }
  if (!tcp.isOpen) await tcp.connect();
  return tcp;
}

export function syncEnabled(): boolean {
  return !!getRest() || !!getTcpUrl();
}

/** undefined = sync disabled; null = enabled but empty; array = stored data */
export async function readVideos(): Promise<Video[] | null | undefined> {
  const rest = getRest();
  if (rest) {
    const d = await rest.get<Video[]>(KEY);
    return d ?? null;
  }
  const c = await getTcp();
  if (c) {
    const s = await c.get(KEY);
    return s ? (JSON.parse(s) as Video[]) : null;
  }
  return undefined;
}

export async function writeVideos(videos: Video[]): Promise<boolean> {
  const rest = getRest();
  if (rest) {
    await rest.set(KEY, videos);
    return true;
  }
  const c = await getTcp();
  if (c) {
    await c.set(KEY, JSON.stringify(videos));
    return true;
  }
  return false;
}
