import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireReception } from "@/lib/require-reception";

const STATUSES = ["Scheduled", "Checked In", "Completed"];

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await requireReception();
    if (denied) return denied;

    const { id } = await params;
    const { status } = await req.json();

    if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    try {
        const updated = await prisma.appointment.update({
            where: { id: Number(id) },
            data: { status },
        });
        return NextResponse.json(updated);
    } catch {
        return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }
}

export async function DELETE(
    _req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await requireReception();
    if (denied) return denied;

    const { id } = await params;

    try {
        await prisma.appointment.delete({ where: { id: Number(id) } });
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    }
}