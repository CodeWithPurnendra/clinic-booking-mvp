"use client"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    ClipboardList,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Stethoscope,
} from "lucide-react"

const features = [
    {
        icon: CalendarDays,
        title: "Today's appointments",
        text: "See who is booked in, doctor by doctor.",
    },
    {
        icon: ClipboardList,
        title: "Patient bookings",
        text: "Review, confirm or change bookings as they come in.",
    },
    {
        icon: Stethoscope,
        title: "Doctor schedules",
        text: "Keep every doctor's availability up to date.",
    },
]

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [capsLockOn, setCapsLockOn] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string>("");

    function checkCapsLock(e: React.KeyboardEvent<HTMLInputElement>) {
        setCapsLockOn(e.getModifierState("CapsLock"));
    }

    async function handleLogin(e: React.SyntheticEvent) {
        e.preventDefault();
        setErrorMsg("");

        if (!email.trim() || !password) {
            setErrorMsg("Please enter your email and password.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || "Could not log in.");
                return;
            }

            router.replace("/dashboard");
        } catch {
            setErrorMsg("Network error. Check your connection and try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-surface-bg px-4 py-10 flex items-center justify-center">
            <div className="w-full max-w-4xl grid md:grid-cols-5 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                {/* Left panel: doctor photo + what reception uses this for (hidden on phones) */}
                <aside className="hidden md:flex md:col-span-2 flex-col bg-brand-primary text-white">
                    <div className="relative h-64 shrink-0">
                        <Image
                            src="/doctor.jpg"
                            alt="Doctor at the clinic"
                            fill
                            priority
                            sizes="(min-width: 768px) 40vw, 0px"
                            className="object-cover object-top"
                        />
                        {/* Fades the photo into the green panel so the text below stays readable */}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-55% to-brand-primary" />
                        <div className="absolute left-8 top-8 w-11 h-11 rounded-full bg-brand-primary/80 flex items-center justify-center">
                            <Stethoscope className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-8 pb-8">
                        <div>
                            <h2 className="text-xl font-bold leading-snug">Al-Noor Clinic</h2>
                            <p className="mt-1 text-sm text-white/80">Reception portal</p>
                        </div>

                        <ul className="space-y-5 my-8">
                            {features.map(({ icon: Icon, title, text }) => (
                                <li key={title} className="flex gap-3">
                                    <span className="mt-0.5 w-8 h-8 shrink-0 rounded-lg bg-white/15 flex items-center justify-center">
                                        <Icon className="w-4 h-4" />
                                    </span>
                                    <span>
                                        <span className="block text-sm font-semibold">{title}</span>
                                        <span className="block text-xs text-white/80 leading-relaxed">{text}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <p className="text-xs text-white/70">For clinic staff only.</p>
                    </div>
                </aside>

                {/* Right panel: the form */}
                <section className="md:col-span-3 p-8 sm:p-12 space-y-8">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 rounded-full bg-brand-tint px-3 py-1.5 text-xs font-semibold text-brand-primary">
                            <Lock className="w-3.5 h-3.5" />
                            Reception Login
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
                        <p className="text-base text-slate-600">
                            Sign in with your staff email and password to open the dashboard.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6" noValidate>
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-semibold text-slate-800">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="name@alnoor.clinic"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (errorMsg) setErrorMsg("");
                                }}
                                autoFocus
                                autoComplete="username"
                                aria-invalid={errorMsg ? true : undefined}
                                aria-describedby={errorMsg ? "login-error" : undefined}
                                className={`w-full rounded-xl border px-4 py-3 text-base text-slate-900 outline-none transition focus:ring-2 ${
                                    errorMsg
                                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                        : "border-slate-200 focus:border-brand-primary focus:ring-brand-primary/20"
                                }`}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-sm font-semibold text-slate-800">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errorMsg) setErrorMsg("");
                                    }}
                                    onKeyUp={checkCapsLock}
                                    onKeyDown={checkCapsLock}
                                    onBlur={() => setCapsLockOn(false)}
                                    autoComplete="current-password"
                                    aria-invalid={errorMsg ? true : undefined}
                                    aria-describedby={errorMsg ? "login-error" : undefined}
                                    className={`w-full rounded-xl border px-4 py-3 pr-12 text-base text-slate-900 outline-none transition focus:ring-2 ${
                                        errorMsg
                                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                            : "border-slate-200 focus:border-brand-primary focus:ring-brand-primary/20"
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>

                            {capsLockOn && (
                                <p className="text-sm font-medium text-amber-700">Caps Lock is on.</p>
                            )}
                        </div>

                        {errorMsg && (
                            <div
                                id="login-error"
                                role="alert"
                                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                            >
                                <AlertCircle className="w-5 h-5 shrink-0 -mt-0.5" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3.5 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="border-t border-slate-100 pt-6 space-y-4">
                        <p className="text-sm text-slate-500">
                            Forgot the password? Ask the clinic administrator to reset it.
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-primary"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to patient booking
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    )
}