import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-reception";

const ROLES = ["RECEPTION", "ADMIN"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicFields = {
    id: true,
    name: true,
    email: true,
    role: true,
    is_active: true,
    createdAt: true,
} as const;

// List all staff accounts (admin only). The password hash is never returned.
export async function GET() {
    const denied = await requireAdmin();
    if (denied) return denied;

    const users = await prisma.user.findMany({
        select: publicFields,
        orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(users);
}

// Create a staff account (admin only).
export async function POST(req: Request) {
    const denied = await requireAdmin();
    if (denied) return denied;

    let body: Record<string, unknown>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const role = String(body.role ?? "RECEPTION");

    if (!name) {
        return NextResponse.json({ error: "Please enter a name." }, { status: 400 });
    }
    if (!EMAIL_PATTERN.test(email)) {
        return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }
    if (password.length < 8) {
        return NextResponse.json(
            { error: "The password must be at least 8 characters." },
            { status: 400 }
        );
    }
    if (!ROLES.includes(role)) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const user = await prisma.user.create({
            data: { name, email, passwordHash, role },
            select: publicFields,
        });
        return NextResponse.json(user, { status: 201 });
    } catch (e) {
        if ((e as { code?: string }).code === "P2002") {
            return NextResponse.json(
                { error: "An account with this email already exists." },
                { status: 409 }
            );
        }
        console.error("Create staff failed:", e);
        return NextResponse.json({ error: "Could not create the account." }, { status: 500 });
    }
}