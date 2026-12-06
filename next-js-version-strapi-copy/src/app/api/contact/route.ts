import { NextResponse } from "next/server";
import { getStrapiURL } from "@/lib/strapi";

// Contact form -> Strapi "Message" collection. Runs on the server so the API token never reaches the browser.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  // Keep the map bounded: drop other addresses whose window has fully expired.
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip)) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden honeypot field: real visitors leave it empty. Pretend success for bots.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const data = {
    name: clean(body.name, 120),
    email: clean(body.email, 200),
    subject: clean(body.subject, 200),
    message: clean(body.message, 5000),
  };
  if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json({ error: "Please fill in your name, a valid email and a message." }, { status: 400 });
  }

  const token = process.env.STRAPI_API_TOKEN;
  if (!token) return NextResponse.json({ error: "Messages are not available right now." }, { status: 503 });

  const res = await fetch(getStrapiURL("/api/messages"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ data }),
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ error: "Could not send your message. Please try again." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
