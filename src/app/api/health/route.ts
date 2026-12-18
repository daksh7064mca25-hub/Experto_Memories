import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

const HEALTH_CACHE_TTL_MS = 60_000;

let cachedHealth: {
  expiresAt: number;
  statusCode: number;
  body: { status: string; database: string; timestamp: string; cached?: boolean };
} | null = null;

export async function GET() {
  const now = Date.now();
  if (cachedHealth && now < cachedHealth.expiresAt) {
    return NextResponse.json(
      { ...cachedHealth.body, cached: true },
      {
        status: cachedHealth.statusCode,
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=60",
        },
      }
    );
  }

  try {
    const conn = await connectToDatabase();

    if (!conn || conn.connection.readyState !== 1) {
      const body = {
        status: "degraded",
        database: "disconnected",
        timestamp: new Date().toISOString(),
      };
      cachedHealth = { expiresAt: now + HEALTH_CACHE_TTL_MS, statusCode: 503, body };
      return NextResponse.json(body, {
        status: 503,
        headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
      });
    }

    // Perform lightweight ping to verify roundtrip latency
    if (conn.connection.db) {
      await conn.connection.db.admin().ping();
    }

    const body = {
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    };
    cachedHealth = { expiresAt: now + HEALTH_CACHE_TTL_MS, statusCode: 200, body };
    return NextResponse.json(body, {
      status: 200,
      headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
    });
  } catch {
    // Fail safely without exposing database credentials, URLs or stack traces
    const body = {
      status: "degraded",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    };
    cachedHealth = { expiresAt: now + HEALTH_CACHE_TTL_MS, statusCode: 503, body };
    return NextResponse.json(body, {
      status: 503,
      headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
    });
  }
}

