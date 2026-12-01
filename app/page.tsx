"use client"
import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Doctor } from "@/types/clinic";

const MOCK_DOCTORS: Doctor[] = [
  { id: 1, name: 'Dr. Layla Al-Sabah', specialty: 'Dermatologist & Laser Specialist', experience_years: 8, fee_kwd: '15.000', avatar_initials: 'LA' },
  { id: 2, name: 'Dr. Tariq Al-Mutairi', specialty: 'Dentist', experience_years: 6, fee_kwd: '10.000', avatar_initials: 'TA' },
  { id: 3, name: 'Dr. Fatima Al-Kandari', specialty: 'Cosmetic Dentist', experience_years: 12, fee_kwd: '17.000', avatar_initials: 'FA' }
];
const TIME_SLOTS: string[] = ['09:30 AM', '10:00 AM', '11:15 AM', '04:00 PM', '05:30 PM'];

export default function PatientBookingPage() {
  const [selectDoctor, setSelectDoctors] = useState<Doctor>(MOCK_DOCTORS[0]);
  const [selectDate, setSelectDate] = useState<string>('2026-12-02');
  const [selectSlote, setSelectSlote] = useState<string>('10:00 AM');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [isBooked, setIsBooked] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  async function handleBookings(e: React.SyntheticEvent) {
    e.preventDefault();
    setErrorMsg('');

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
          fee_kwd: selectDoctor.fee_kwd,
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

        {isBooked ? (
          <div className="text-center space-y-4 py-6">
            <CheckCircle2 className="w-12 h-12 text-brand-primary mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Booking Confirmed</h2>
            <div className="bg-surface-bg rounded-xl p-4 text-left text-sm space-y-1.5 border border-slate-200">
              <p><strong>Patient:</strong> {patientName}</p>
              <p><strong>Doctor:</strong> {selectDoctor.name}</p>
              <p><strong>Date & Slot:</strong> {selectDate} at {selectSlote}</p>
              <p><strong>Fee:</strong> {selectDoctor.fee_kwd} KWD</p>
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
              <div className="space-y-2">
                {MOCK_DOCTORS.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setSelectDoctors(doc)}
                    className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between ${
                      doc.id === selectDoctor.id ? 'border-brand-primary bg-brand-tint' : 'border-slate-200 bg-white'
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
                    <span className="text-sm font-bold text-brand-primary">{doc.fee_kwd} KWD</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Select Date & Time</p>
              <input
                type="date"
                value={selectDate}
                onChange={(e) => setSelectDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm mb-3"
              />
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setSelectSlote(slot)}
                    className={`py-2 rounded-lg text-xs font-medium border ${
                      slot === selectSlote ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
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
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-sm"
              >
                {isSubmitting ? 'Booking...' : `Confirm Booking ${selectDoctor.fee_kwd} KWD`}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}