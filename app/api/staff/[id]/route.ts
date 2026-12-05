import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentStaff, requireAdmin } from "@/lib/require-reception";

const ROLES = ["RECEPTION", "ADMIN"];

const publicFields = {
    id: true,
    name: true,
    email: true,
    role: true,
    is_active: true,
    createdAt: true,
} as const;

// Activate / deactivate, change role, or reset the password (admin only).
export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { id } = await params;
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return NextResponse.json({ error: "Invalid user." }, { status: 400 });
    }

    let body: Record<string, unknown>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const data: { is_active?: boolean; role?: string; passwordHash?: string } = {};

    if ("is_active" in body) {
        if (typeof body.is_active !== "boolean") {
            return NextResponse.json({ error: "Invalid status." }, { status: 400 });
        }
        data.is_active = body.is_active;
    }

    if ("role" in body) {
        const role = String(body.role);
        if (!ROLES.includes(role)) {
            return NextResponse.json({ error: "Invalid role." }, { status: 400 });
        }
        data.role = role;
    }

    if ("password" in body) {
        const password = String(body.password ?? "");
        if (password.length < 8) {
            return NextResponse.json(
                { error: "The password must be at least 8 characters." },
                { status: 400 }
            );
        }
        data.passwordHash = await bcrypt.hash(password, 12);
    }

    if (Object.keys(data).length === 0) {
        return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    // An admin can't lock themselves out: there is always at least one active admin.
    const me = await getCurrentStaff();
    if (
        me &&
        me.userId === userId &&
        (data.is_active === false || (data.role !== undefined && data.role !== "ADMIN"))
    ) {
        return NextResponse.json(
            { error: "You can't deactivate or demote your own account." },
            { status: 400 }
        );
    }

    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data,
            select: publicFields,
        });
        return NextResponse.json(user);
    } catch (e) {
        if ((e as { code?: string }).code === "P2025") {
            return NextResponse.json({ error: "User not found." }, { status: 404 });
        }
        console.error("Update staff failed:", e);
        return NextResponse.json({ error: "Could not update the account." }, { status: 500 });
    }
}