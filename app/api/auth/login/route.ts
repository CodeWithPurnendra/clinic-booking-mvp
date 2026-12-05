import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
    SESSION_COOKIE,
    SESSION_MAX_AGE,
    createSessionToken,
} from "@/lib/auth";

// Simple brute-force protection (in memory, resets when the server restarts).
// Keyed on IP + email, so one person can't lock the whole clinic out.
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Compared against when the email is unknown, so a wrong email and a wrong
// password take the same time and can't be told apart.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

    let email = "";
    let password = "";
    try {
        const body = await req.json();
        email = String(body.email ?? "").trim().toLowerCase();
        password = String(body.password ?? "");
    } catch {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    if (!email || !password) {
        return NextResponse.json(
            { error: "Please enter your email and password." },
            { status: 400 }
        );
    }

    const key = `${ip}:${email}`;
    const now = Date.now();
    const entry = attempts.get(key);

    if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
        return NextResponse.json(
            { error: "Too many attempts. Please try again in 15 minutes." },
            { status: 429 }
        );
    }

    let user;
    try {
        user = await prisma.user.findUnique({ where: { email } });
    } catch (err) {
        console.error("Login lookup failed:", err);
        return NextResponse.json({ error: "Could not log in. Try again." }, { status: 500 });
    }

    const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !user.is_active || !passwordOk) {
        const fresh = !entry || entry.resetAt <= now;
        attempts.set(key, {
            count: fresh ? 1 : entry.count + 1,
            resetAt: fresh ? now + WINDOW_MS : entry.resetAt,
        });
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    attempts.delete(key);

    let token: string;
    try {
        token = await createSessionToken({ id: user.id, role: user.role });
    } catch {
        return NextResponse.json(
            { error: "Login is not configured on the server." },
            { status: 500 }
        );
    }

    const res = NextResponse.json({ ok: true, user: { name: user.name, role: user.role } });
    res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_MAX_AGE,
    });
    return res;
}