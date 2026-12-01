import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const doctorId = Number(searchParams.get("doctor_id"));
  const date = searchParams.get("date");

  if (!doctorId || !date) return NextResponse.json([]);

  try {
    const rows = await prisma.appointment.findMany({
      where: { doctor_id: doctorId, date },
      select: { slot: true },
    });

    return NextResponse.json(rows.map((r) => r.slot));
  } catch {
    return NextResponse.json({ error: "Could not load booked slots." }, { status: 500 });
  }
}