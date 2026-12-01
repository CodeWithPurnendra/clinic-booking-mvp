"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight } from "lucide-react";
import { TIME_SLOTS, kuwaitNow, slotToMinutes } from "@/lib/clinic-time";

interface DoctorRow {
  id: number;
  name: string;
  specialty: string;
  experience_years: number;
  fee_kwd: number;
  avatar_initials: string;
}

function slotUnavailable(
  slot: string,
  booked: string[],
  date: string,
  today: string,
  nowMin: number
): boolean {
  if (booked.includes(slot)) return true;
  return today !== '' && date === today && slotToMinutes(slot) <= nowMin;
}

export default function PatientBookingPage() {
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [selectDoctorId, setSelectDoctorId] = useState<number | null>(null);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState<boolean>(true);
  const [todayStr, setTodayStr] = useState<string>('');
  const [nowMin, setNowMin] = useState<number>(0);
  const [selectDate, setSelectDate] = useState<string>('');
  const [selectSlote, setSelectSlote] = useState<string>('10:00 AM');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [isBooked, setIsBooked] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const selectDoctor = doctors.find((d) => d.id === selectDoctorId) ?? null;

  // Keep today's date and the current Kuwait time up to date
  useEffect(() => {
    function tick() {
      const n = kuwaitNow();
      setTodayStr(n.date);
      setNowMin(n.minutes);
      setSelectDate((prev) => prev || n.date);
    }

    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  // Load doctors from the database
  useEffect(() => {
    async function loadDoctors() {
      try {
        const res = await fetch('/api/doctors', { cache: 'no-store' });
        const data: DoctorRow[] = await res.json();
        if (!res.ok) {
          setErrorMsg('Could not load doctors.');
          return;
        }
        setDoctors(data);
        if (data.length > 0) setSelectDoctorId(data[0].id);
      } catch {
        setErrorMsg('Network error while loading doctors.');
      } finally {
        setIsLoadingDoctors(false);
      }
    }

    loadDoctors();
  }, []);

  // Load already-booked slots for the chosen doctor and date
  useEffect(() => {
    if (selectDoctorId === null || !selectDate) return;
    let cancelled = false;

    async function loadBooked() {
      try {
        const res = await fetch(
          `/api/appointments/booked?doctor_id=${selectDoctorId}&date=${selectDate}`,
          { cache: 'no-store' }
        );
        const data: string[] = await res.json();
        if (cancelled) return;
        setBookedSlots(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setBookedSlots([]);
      }
    }

    loadBooked();
    return () => { cancelled = true; };
  }, [selectDoctorId, selectDate, isBooked]);

  // If the chosen slot is taken or already past, move to the first free one
  useEffect(() => {
    if (!selectDate) return;
    setSelectSlote((prev) =>
      prev && !slotUnavailable(prev, bookedSlots, selectDate, todayStr, nowMin)
        ? prev
        : (TIME_SLOTS.find((s) => !slotUnavailable(s, bookedSlots, selectDate, todayStr, nowMin)) ?? '')
    );
  }, [bookedSlots, selectDate, todayStr, nowMin]);

  async function handleBookings(e: React.SyntheticEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!selectDoctor) {
      setErrorMsg('Please choose a doctor.');
      return;
    }

    if (!selectDate || selectDate < todayStr) {
      setErrorMsg('Please choose today or a future date.');
      return;
    }

    if (!selectSlote || slotUnavailable(selectSlote, bookedSlots, selectDate, todayStr, nowMin)) {
      setErrorMsg('Please choose an available time slot.');
      return;
    }

    if (!patientName.trim() || !patientPhone.trim()) {
      setErrorMsg('Please enter both your name and phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_name: patientName.trim(),
          patient_phone: patientPhone.trim(),
          doctor_id: selectDoctor.id,
          date: selectDate,
          slot: selectSlote,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete booking.');
        return;
      }

      setIsBooked(true);
    } catch {
      setErrorMsg('Network error while booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBookAnother() {
    setPatientName('');
    setPatientPhone('');
    setErrorMsg('');
    setIsBooked(false);
  }

  return (
    <main className="min-h-screen bg-surface-bg py-6 px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-5 space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">Al-Noor Clinic</h1>
          <Link className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary bg-brand-tint px-3 py-1.5 rounded-full" href="/dashboard">
            Reception<ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        {isBooked && selectDoctor ? (
          <div className="text-center space-y-4 py-6">
            <CheckCircle2 className="w-12 h-12 text-brand-primary mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Booking Confirmed</h2>
            <div className="bg-surface-bg rounded-xl p-4 text-left text-sm space-y-1.5 border border-slate-200">
              <p><strong>Patient:</strong> {patientName}</p>
              <p><strong>Doctor:</strong> {selectDoctor.name}</p>
              <p><strong>Date & Slot:</strong> {selectDate} at {selectSlote}</p>
              <p><strong>Fee:</strong> {selectDoctor.fee_kwd.toFixed(3)} KWD</p>
            </div>
            <button
              type="button"
              onClick={handleBookAnother}
              className="w-full py-2.5 rounded-xl border border-brand-primary text-brand-primary font-medium hover:bg-brand-tint"
            >
              Book Another Appointment
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Choose Specialist</p>
              {isLoadingDoctors ? (
                <p className="text-xs text-slate-500 py-4 text-center">Loading doctors...</p>
              ) : doctors.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No doctors available.</p>
              ) : (
                <div className="space-y-2">
                  {doctors.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => setSelectDoctorId(doc.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between ${doc.id === selectDoctorId ? 'border-brand-primary bg-brand-tint' : 'border-slate-200 bg-white'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-tint text-brand-primary font-bold flex items-center justify-center text-sm">
                          {doc.avatar_initials}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{doc.name}</p>
                          <p className="text-xs text-slate-500">{doc.specialty}</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-brand-primary">{doc.fee_kwd.toFixed(3)} KWD</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Select Date & Time</p>
              <input
                type="date"
                value={selectDate}
                min={todayStr}
                onChange={(e) => setSelectDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm mb-3"
              />
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const unavailable = slotUnavailable(slot, bookedSlots, selectDate, todayStr, nowMin);
                  return (
                    <button
                      type="button"
                      key={slot}
                      disabled={unavailable}
                      onClick={() => setSelectSlote(slot)}
                      className={`py-2 rounded-lg text-xs font-medium border ${unavailable
                        ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                        : slot === selectSlote
                          ? 'bg-brand-primary text-white border-brand-primary'
                          : 'bg-white text-slate-700 border-slate-200'
                        }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
              {selectDate && TIME_SLOTS.every((s) => slotUnavailable(s, bookedSlots, selectDate, todayStr, nowMin)) && (
                <p className="text-xs text-slate-500 mt-2">No slots left on this date. Please pick another day.</p>
              )}
            </div>

            <form onSubmit={handleBookings} className="space-y-3">
              <p className="text-sm font-semibold text-slate-700">Patient Details</p>
              <input
                type="text"
                placeholder="Full Name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
              <input
                type="tel"
                placeholder="+965 XXXX XXXX"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
              {errorMsg && (
                <p className="text-xs font-medium text-red-600">{errorMsg}</p>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !selectDoctor || !selectSlote || !selectDate}
                className="w-full py-3 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-sm"
              >
                {isSubmitting
                  ? 'Booking...'
                  : selectDoctor
                    ? `Confirm Booking ${selectDoctor.fee_kwd.toFixed(3)} KWD`
                    : 'Confirm Booking'}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}