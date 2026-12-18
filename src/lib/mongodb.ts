import mongoose from "mongoose";
import dns from "dns";

const isCloudflareWorkers =
  typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

// Ensure Node can resolve MongoDB SRV records when the local DNS resolver (e.g. 127.0.0.1 or Windows loopback) does not support SRV lookups
function ensurePublicDns(): void {
  if (isCloudflareWorkers) return;
  try {
    const currentServers = dns.getServers();
    const hasLoopback = currentServers.some((s) => s.startsWith("127.") || s === "::1");
    if (hasLoopback || currentServers.length === 0) {
      dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
    }
  } catch {
    // Ignore DNS config errors in edge/browser environments
  }
}

ensurePublicDns();

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * Connects to MongoDB with connection caching to avoid leaking pools
 * across Next.js App Router serverless invocations and hot reloads.
 * 
 * In production: Throws an explicit error if MONGODB_URI is missing or unreachable.
 * In development/test: Returns null if MONGODB_URI is missing, allowing local dev fallbacks.
 */
export async function connectToDatabase(): Promise<typeof mongoose | null> {
  const isProduction = process.env.NODE_ENV === "production" && process.env.ALLOW_IN_MEMORY_TEST !== "true";
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    if (isProduction) {
      throw new Error("MONGODB_URI environment variable is missing in production.");
    }
    return null;
  }

  if (cached.conn && cached.conn.connection.readyState === 1) {
    if (!isCloudflareWorkers) {
      return cached.conn;
    }
    // On Cloudflare Workers, sockets created inside an earlier finished HTTP request
    // cannot be reused across request contexts and awaiting them can hang indefinitely.
    // Race a fast 50ms ping; if it fails or hangs, reset without awaiting disconnect().
    try {
      await Promise.race([
        cached.conn.connection.db?.admin().ping() ?? Promise.resolve(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("ping_timeout")), 50)),
      ]);
      return cached.conn;
    } catch {
      cached.conn = null;
      cached.promise = null;
      void mongoose.disconnect().catch(() => {});
    }
  }

  // If a previously cached connection was dropped/disconnected (e.g. isolate/request lifecycle),
  // clear both conn and the resolved promise so connectToDatabase establishes a fresh socket.
  if (cached.conn && cached.conn.connection.readyState !== 1 && cached.conn.connection.readyState !== 2) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    ensurePublicDns();

    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      maxPoolSize: isCloudflareWorkers ? 1 : 10,
      minPoolSize: 0,
      maxIdleTimeMS: isCloudflareWorkers ? 5000 : undefined,
      serverMonitoringMode: isCloudflareWorkers ? "poll" : "auto",
      heartbeatFrequencyMS: isCloudflareWorkers ? 60000 : 10000,
    };

    cached.promise = (async () => {
      try {
        return await mongoose.connect(MONGODB_URI, opts);
      } catch (firstErr: any) {
        const msg = firstErr?.message || String(firstErr);
        // If DNS SRV query refused or failed on local Windows resolver, force public DNS and retry once
        if (!isCloudflareWorkers && (msg.includes("querySrv") || msg.includes("ECONNREFUSED") || msg.includes("ENOTFOUND"))) {
          try {
            dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
            await new Promise((r) => setTimeout(r, 200));
            return await mongoose.connect(MONGODB_URI, opts);
          } catch (retryErr: any) {
            throw retryErr;
          }
        }
        throw firstErr;
      }
    })();
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err: any) {
    cached.promise = null;
    cached.conn = null;

    const errMsg = err?.message || String(err);
    console.error("MongoDB Atlas connection error:", errMsg);

    if (
      errMsg.includes("whitelist") ||
      errMsg.includes("SSL alert number 80") ||
      errMsg.includes("tlsv1 alert internal error") ||
      err?.name === "MongooseServerSelectionError"
    ) {
      console.error(
        "\n================================================================================" +
        "\n[ACTION REQUIRED] MongoDB Atlas Connection Blocked:" +
        "\nYour current IP address is not whitelisted on MongoDB Atlas Network Access." +
        "\nGo to MongoDB Atlas -> Network Access -> Add IP Address -> Add Current IP Address." +
        "\n================================================================================\n"
      );
    }

    throw new Error(`Database connection failed: ${errMsg}`);
  }
}
