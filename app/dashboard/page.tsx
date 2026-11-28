"use client"
import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Calendar, CheckCircle2, Clock, Users } from "lucide-react"

interface Appointment {
    id: number;
    patient_name: string;
    patient_phone: string;
    doctor_name: string; slot: string;
    fee_kwd: number;
    status: "Scheduled" | "Checked In" | "Completed";
}

const INITIAL_APPOINTMENTS: Appointment[] = [
    {
        id: 1,
        patient_name: "Sara Al-Mansoor",
        patient_phone: "+965 9912 3456",
        doctor_name: "Dr. Layla Al-Sabah",
        slot: "09:30 AM",
        fee_kwd: 15.0,
        status: "Completed",
    },
    {
        id: 2,
        patient_name: "Yousef Al-Enezi",
        patient_phone: "+965 6645 7890",
        doctor_name: "Dr. Tariq Al-Mutairi",
        slot: "10:00 AM",
        fee_kwd: 10.0,
        status: "Checked In",
    },
    {
        id: 3,
        patient_name: "Noura Al-Qahtani",
        patient_phone: "+965 5523 8811",
        doctor_name: "Dr. Fatima Al-Kandari",
        slot: "11:15 AM",
        fee_kwd: 17.0,
        status: "Scheduled",
    },
];

export default function ReceptionDashboard() {
    const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
    const [selectDoctor, setSelectDoctor] = useState<string>("All");

    const filteredAppointments = selectDoctor === "All" ? appointments : appointments.filter((apt) => {
        apt.doctor_name === selectDoctor;
    });
    const totalRevenue = appointments.reduce((sum, apt) => sum + apt.fee_kwd, 0);
    const checkedInCount = appointments.filter((apt) => apt.status !== "Scheduled").length;

    const handleStatusChange = (id: number, newStatus: Appointment["status"]) => {
        setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, status: newStatus } : apt)));
    }

    return (
        <main className="min-h-screen bg-surface-bg py-8 px-4">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Al-Noor Clinic, Reception</h1>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1"><Calendar className="w-3.5 h-3.5 text-brand-primary" />Saturday, 28 Nov 2026</p>
                    </div>

                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Patient Booking
                    </Link>
                </div>

                {/* KPI Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>Total Bookings</span>
                            <Users className="w-4 h-4 text-brand-primary" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-2">{appointments.length}</p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>Checked In / Seen</span>
                            <CheckCircle2 className="w-4 h-4 text-brand-primary" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-2">
                            {checkedInCount} / {appointments.length}
                        </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                            <span>Daily Revenue</span>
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
                        <h2 className="text-sm font-bold text-slate-900">Today&apos;s Appointment Queue</h2>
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
                    </div>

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
                                        {apt.doctor_name} · <strong className="text-slate-700">{apt.fee_kwd.toFixed(3)} KWD</strong>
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
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </main >
    )
};

