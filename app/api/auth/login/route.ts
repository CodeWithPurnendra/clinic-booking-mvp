import { NextResponse } from "next/server";
import {
    SESSION_COOKIE,
    SESSION_MAX_AGE,
    createSessionToken,
    passwordMatches,
} from "@/lib/auth";

// Simple brute-force protection (in memory, resets when the server restarts)
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
    const now = Date.now();
    const entry = attempts.get(ip);

    if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
        return NextResponse.json(
            { error: "Too many attempts. Please try again in 15 minutes." },
            { status: 429 }
        );
    }

    let password = "";
    try {
        const body = await req.json();
        password = String(body.password ?? "");
    } catch {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    let ok = false;
    try {
        ok = await passwordMatches(password);
    } catch {
        return NextResponse.json(
            { error: "Login is not configured on the server." },
            { status: 500 }
        );
    }

    if (!ok) {
        const fresh = !entry || entry.resetAt <= now;
        attempts.set(ip, {
            count: fresh ? 1 : entry.count + 1,
            resetAt: fresh ? now + WINDOW_MS : entry.resetAt,
        });
        return NextResponse.json({ error: "Wrong password." }, { status: 401 });
    }

    attempts.delete(ip);

    const token = await createSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_MAX_AGE,
    });
    return res;
}