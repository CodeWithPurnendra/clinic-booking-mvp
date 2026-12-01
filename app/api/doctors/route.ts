import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const doctors = await prisma.doctor.findMany({ orderBy: { id: "asc" } });
    return NextResponse.json(doctors);
}