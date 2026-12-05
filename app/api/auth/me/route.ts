import { NextResponse } from "next/server";
import { getCurrentStaff } from "@/lib/require-reception";

// Who is logged in? Used by the dashboard header and the staff page.
export async function GET() {
    const staff = await getCurrentStaff();
    if (!staff) return NextResponse.json({ user: null }, { status: 401 });

    return NextResponse.json({
        user: { id: staff.userId, name: staff.name, role: staff.role },
    });
}