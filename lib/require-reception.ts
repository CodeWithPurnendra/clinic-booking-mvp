import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

// Returns a 401 response if the caller is not logged in, otherwise null.
export async function requireReception(): Promise<NextResponse | null> {
    const store = await cookies();
    const ok = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
    return ok ? null : NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}