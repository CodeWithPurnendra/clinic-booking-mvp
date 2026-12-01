import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const doctors = await prisma.doctor.findMany({ orderBy: { id: "asc" } });
        return NextResponse.json(doctors);
    } catch {
        return NextResponse.json({ error: "Could not load doctors." }, { status: 500 });
    }
}