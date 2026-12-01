import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireReception } from "@/lib/require-reception";
import { TIME_SLOTS, kuwaitNow, slotToMinutes } from "@/lib/clinic-time";

export async function GET() {
    const denied = await requireReception();
    if (denied) return denied;

    const rows = await prisma.appointment.findMany({
        include: { doctor: true },
        orderBy: [{ date: "asc" }, { id: "asc" }],
    });

    return NextResponse.json(
        rows.map((a) => ({
            id: a.id,
            patient_name: a.patient_name,
            patient_phone: a.patient_phone,
            doctor_name: a.doctor.name,
            date: a.date,
            slot: a.slot,
            fee_kwd: a.fee_kwd,
            status: a.status,
        }))
    );
}

export async function POST(req: Request) {
    const body = await req.json();
    const { patient_name, patient_phone, doctor_id, date, slot } = body;

    if (!patient_name || !patient_phone || !doctor_id || !date || !slot) {
        return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
        return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    }

    if (!TIME_SLOTS.includes(String(slot))) {
        return NextResponse.json({ error: "Invalid time slot." }, { status: 400 });
    }

    const now = kuwaitNow();

    if (String(date) < now.date) {
        return NextResponse.json(
            { error: "You can't book a date in the past." },
            { status: 400 }
        );
    }

    if (String(date) === now.date && slotToMinutes(String(slot)) <= now.minutes) {
        return NextResponse.json(
            { error: "That time has already passed. Please pick a later slot." },
            { status: 400 }
        );
    }

    const doctor = await prisma.doctor.findUnique({ where: { id: Number(doctor_id) } });
    if (!doctor) {
        return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    }

    try {
        const appointment = await prisma.appointment.create({
            data: {
                patient_name: String(patient_name).trim(),
                patient_phone: String(patient_phone).trim(),
                date: String(date),
                slot: String(slot),
                fee_kwd: doctor.fee_kwd,
                doctor_id: doctor.id,
            },
        });
        return NextResponse.json(appointment, { status: 201 });
    } catch (e) {
        if ((e as { code?: string }).code === "P2002") {
            return NextResponse.json(
                { error: "That time slot is already booked. Please pick another." },
                { status: 409 }
            );
        }
        return NextResponse.json({ error: "Could not complete booking." }, { status: 500 });
    }
}