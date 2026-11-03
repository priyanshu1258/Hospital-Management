import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { TooManyRequestsError } from "@/lib/utils/errors";

// In-memory sliding window fallback for local development, offline runs, and unit tests
export class MemoryRatelimit {
  private hits: Map<string, number[]> = new Map();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async limit(identifier: string) {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    const timestamps = (this.hits.get(identifier) || []).filter((t) => t > windowStart);

    if (timestamps.length >= this.maxRequests) {
      return {
        success: false,
        limit: this.maxRequests,
        remaining: 0,
        reset: Math.min(...timestamps) + this.windowMs,
      };
    }

    timestamps.push(now);
    this.hits.set(identifier, timestamps);

    return {
      success: true,
      limit: this.maxRequests,
      remaining: this.maxRequests - timestamps.length,
      reset: now + this.windowMs,
    };
  }

  reset() {
    this.hits.clear();
  }
}

const isUpstashConfigured =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN) &&
  !process.env.UPSTASH_REDIS_REST_URL?.includes("your-instance") &&
  !process.env.UPSTASH_REDIS_REST_TOKEN?.includes("your-upstash-token");

let redis: Redis | null = null;
if (isUpstashConfigured) {
  try {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  } catch (err) {
    console.warn("Failed to initialize Upstash Redis, falling back to memory rate limiting:", err);
  }
}

// 5 requests per 15 minutes for registration
export const registerLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "15 m"),
      analytics: true,
      prefix: "ratelimit:register",
    })
  : new MemoryRatelimit(5, 15 * 60 * 1000);

// 10 requests per 1 minute for queue join
export const queueJoinLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, "1 m"),
      analytics: true,
      prefix: "ratelimit:queue_join",
    })
  : new MemoryRatelimit(10, 60 * 1000);

export async function rateLimitRegister(ip: string) {
  // Allow localhost (development / local machine) to not be blocked by 5 requests per 15 min
  if (ip === "127.0.0.1" || ip === "::1" || ip === "localhost") {
    return { success: true, limit: 1000, remaining: 1000, reset: Date.now() + 60000 };
  }
  try {
    const result = await registerLimiter.limit(`register_${ip}`);
    if (!result.success) {
      throw new TooManyRequestsError("Too many registration attempts. Please try again after 15 minutes.");
    }
    return result;
  } catch (err) {
    if (err instanceof TooManyRequestsError) throw err;
    console.warn("Rate limit check failed, allowing request:", err);
    return { success: true, limit: 5, remaining: 5, reset: Date.now() + 60000 };
  }
}

export async function rateLimitQueueJoin(userId: string) {
  const result = await queueJoinLimiter.limit(`queue_join_${userId}`);
  if (!result.success) {
    throw new TooManyRequestsError("Queue join limit reached. Maximum 10 requests per minute.");
  }
  return result;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip") || "127.0.0.1";
}
