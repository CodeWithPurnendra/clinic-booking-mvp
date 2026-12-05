"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Calendar, CheckCircle2, Clock, LogOut, Trash2, UserCog, Users } from "lucide-react"
import { kuwaitNow, slotToMinutes } from "@/lib/clinic-time"

interface Appointment {
    id: number;
    patient_name: string;
    patient_phone: string;
    doctor_name: string;
    date?: string;
    slot: string;
    fee_kwd: number;
    status: "Scheduled" | "Checked In" | "Completed";
}

export default function ReceptionDashboard() {
    const router = useRouter();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [selectDoctor, setSelectDoctor] = useState<string>("All");
    const [today, setToday] = useState<string>("");
    const [selectedDate, setSelectedDate] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [me, setMe] = useState<{ name: string; role: string } | null>(null);

    // Who is signed in? Used for the "Signed in as" line and the admin-only Staff button
    useEffect(() => {
        fetch("/api/auth/me", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => setMe(d?.user ?? null))
            .catch(() => setMe(null));
    }, []);

    // Read today's date once in the browser (Kuwait time)
    useEffect(() => {
        const t = kuwaitNow().date;
        setToday(t);
        setSelectedDate(t);
    }, []);

    useEffect(() => {
        async function loadAppointments() {
            try {
                const res = await fetch("/api/appointments", { cache: "no-store" });
                if (res.status === 401) {
                    router.replace("/login");
                    return;
                }
                const data = await res.json();
                if (!res.ok) {
                    setErrorMsg(data.error || "Failed to load appointments.");
                    return;
                }
                setAppointments(data);
            } catch {
                setErrorMsg("Network error while loading appointments.");
            } finally {
                setIsLoading(false);
            }
        }

        loadAppointments();
    }, [router]);

    const isToday = selectedDate !== "" && selectedDate === today;

    const dayAppointments = appointments
        .filter((apt) => apt.date === selectedDate)
        .sort((a, b) => slotToMinutes(a.slot) - slotToMinutes(b.slot));

    const filteredAppointments =
        selectDoctor === "All"
            ? dayAppointments
            : dayAppointments.filter((apt) => apt.doctor_name === selectDoctor);

    const totalRevenue = dayAppointments.reduce((sum, apt) => sum + Number(apt.fee_kwd || 0), 0);
    const checkedInCount = dayAppointments.filter((apt) => apt.status !== "Scheduled").length;

    const prettyDate = selectedDate
        ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "short",
              year: "numeric",
          })
        : "";

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } finally {
            router.replace("/login");
        }
    };

    const handleStatusChange = async (id: number, newStatus: Appointment["status"]) => {
        setErrorMsg("");

        // Optimistically update UI, then sync with backend
        const previous = appointments;
        setAppointments((prev) =>
            prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt))
        );

        try {
            const res = await fetch(`/api/appointments/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });

            if (res.status === 401) {
                router.replace("/login");
                return;
            }

            if (!res.ok) {
                const data = await res.json();
                setAppointments(previous);
                setErrorMsg(data.error || "Failed to update status.");
            }
        } catch {
            setAppointments(previous);
            setErrorMsg("Network error while updating status.");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this appointment? This cannot be undone.")) return;
        setErrorMsg("");

        const previous = appointments;
        setAppointments((prev) => prev.filter((apt) => apt.id !== id));

        try {
            const res = await fetch(`/api/appointments/${id}`, { method: "DELETE" });

            if (res.status === 401) {
                router.replace("/login");
                return;
            }

            if (!res.ok) {
                const data = await res.json();
                setAppointments(previous);
                setErrorMsg(data.error || "Failed to delete appointment.");
            }
        } catch {
            setAppointments(previous);
            setErrorMsg("Network error while deleting appointment.");
        }
    };

    return (
        <main className="min-h-screen bg-surface-bg py-8 px-4">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Al-Noor Clinic, Reception</h1>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                            {prettyDate || "Loading date..."}
                        </p>
                        {me && (
                            <p className="text-xs text-slate-500 mt-1">
                                Signed in as <strong className="text-slate-700">{me.name}</strong> ({me.role === "ADMIN" ? "Admin" : "Reception"})
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {me?.role === "ADMIN" && (
                            <Link
                                href="/dashboard/staff"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary"
                            >
                                <UserCog className="w-3.5 h-3.5" />
                                Staff
                            </Link>
                        )}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Patient Booking
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:text-red-600 hover:border-red-200"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Logout
                        </button>
                    </div>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>Total Bookings</span>
                            <Users className="w-4 h-4 text-brand-primary" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-2">{dayAppointments.length}</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>Checked In / Seen</span>
                            <CheckCircle2 className="w-4 h-4 text-brand-primary" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-2">
                            {checkedInCount} / {dayAppointments.length}
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>{isToday ? "Daily Revenue" : "Revenue for this day"}</span>
                            <Clock className="w-4 h-4 text-brand-primary" />
                        </div>
                        <p className="text-2xl font-bold text-brand-primary mt-2">
                            {totalRevenue.toFixed(3)} KWD
                        </p>
                    </div>
                </div>

                {/* Appointment Queue */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-sm font-bold text-slate-900">
                            {isToday ? "Today's Appointment Queue" : "Appointment Queue"}
                        </h2>

                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700"
                            />
                            {!isToday && today !== "" && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedDate(today)}
                                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-brand-primary text-brand-primary hover:bg-brand-tint"
                                >
                                    Today
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["All", "Dr. Layla Al-Sabah", "Dr. Tariq Al-Mutairi", "Dr. Fatima Al-Kandari"].map((doc) => (
                            <button
                                key={doc}
                                type="button"
                                onClick={() => setSelectDoctor(doc)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${selectDoctor === doc
                                        ? "bg-brand-primary text-white border-brand-primary"
                                        : "bg-white text-slate-600 border-slate-200"
                                    }`}
                            >
                                {doc}
                            </button>
                        ))}
                    </div>

                    {errorMsg && (
                        <p className="text-xs font-medium text-red-600">{errorMsg}</p>
                    )}

                    {isLoading || !selectedDate ? (
                        <p className="text-xs text-slate-500 py-6 text-center">Loading appointments...</p>
                    ) : filteredAppointments.length === 0 ? (
                        <p className="text-xs text-slate-500 py-6 text-center">No appointments for this date.</p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {filteredAppointments.map((apt) => (
                                <div
                                    key={apt.id}
                                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2.5">
                                            <span className="px-2.5 py-0.5 rounded-md bg-brand-tint text-brand-primary font-semibold text-xs">
                                                {apt.slot}
                                            </span>
                                            <p className="font-semibold text-slate-900 text-sm">{apt.patient_name}</p>
                                            <span className="text-xs text-slate-500">{apt.patient_phone}</span>
                                        </div>
                                        <p className="text-xs text-slate-500">
                                            {apt.doctor_name} · <strong className="text-slate-700">{Number(apt.fee_kwd).toFixed(3)} KWD</strong>
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${apt.status === "Completed"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : apt.status === "Checked In"
                                                        ? "bg-amber-50 text-amber-700"
                                                        : "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {apt.status}
                                        </span>

                                        {apt.status === "Scheduled" && (
                                            <button
                                                type="button"
                                                onClick={() => handleStatusChange(apt.id, "Checked In")}
                                                className="px-3 py-1.5 rounded-lg bg-brand-primary text-white text-xs font-medium hover:bg-brand-dark"
                                            >
                                                Check In
                                            </button>
                                        )}
                                        {apt.status === "Checked In" && (
                                            <button
                                                type="button"
                                                onClick={() => handleStatusChange(apt.id, "Completed")}
                                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                                            >
                                                Complete
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(apt.id)}
                                            aria-label="Delete appointment"
                                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </main>
    )
}