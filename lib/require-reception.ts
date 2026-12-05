import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, readSession } from "@/lib/auth";

export type CurrentStaff = { userId: number; name: string; role: string };

const unauthorized = () => NextResponse.json({ error: "Unauthorized." }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden." }, { status: 403 });

// Who is logged in right now? The role and active flag come from the database,
// so deactivating a user or changing a role takes effect immediately.
export async function getCurrentStaff(): Promise<CurrentStaff | null> {
    const store = await cookies();
    const session = await readSession(store.get(SESSION_COOKIE)?.value);
    if (!session) return null;

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, name: true, role: true, is_active: true },
    });
    if (!user || !user.is_active) return null;

    return { userId: user.id, name: user.name, role: user.role };
}

// Returns a 401 response if the caller is not logged-in staff, otherwise null.
export async function requireReception(): Promise<NextResponse | null> {
    const staff = await getCurrentStaff();
    if (!staff || !["RECEPTION", "ADMIN"].includes(staff.role)) return unauthorized();
    return null;
}

// For admin-only actions (for example, adding staff accounts).
export async function requireAdmin(): Promise<NextResponse | null> {
    const staff = await getCurrentStaff();
    if (!staff) return unauthorized();
    if (staff.role !== "ADMIN") return forbidden();
    return null;
}