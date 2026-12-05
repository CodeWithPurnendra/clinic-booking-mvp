"use client"
import { useState } from "react"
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
                {/* Left panel: what reception uses this for (hidden on phones) */}
                <aside className="hidden md:flex md:col-span-2 flex-col justify-between bg-brand-primary text-white p-8">
                    <div>
                        <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center">
                            <Stethoscope className="w-5 h-5" />
                        </div>
                        <h2 className="mt-5 text-xl font-bold leading-snug">Al-Noor Clinic</h2>
                        <p className="mt-1 text-sm text-white/80">Reception portal</p>
                    </div>

                    <ul className="space-y-5 my-10">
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
                </aside>

                {/* Right panel: the form */}
                <section className="md:col-span-3 p-6 sm:p-10 space-y-6">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-brand-tint text-brand-primary flex items-center justify-center">
                            <Lock className="w-4 h-4" />
                        </div>
                        <div>
                            <h1 className="text-base font-bold text-slate-900">Reception Login</h1>
                            <p className="text-xs text-slate-500">Al-Noor Clinic</p>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600">
                        Sign in with your staff email and password.
                    </p>

                    <form onSubmit={handleLogin} className="space-y-4" noValidate>
                        <div className="space-y-1.5">
                            <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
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
                                className={`w-full rounded-xl border px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                                    errorMsg
                                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                        : "border-slate-200 focus:border-brand-primary focus:ring-brand-primary/20"
                                }`}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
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
                                    className={`w-full rounded-xl border px-3 py-2.5 pr-11 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                                        errorMsg
                                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                            : "border-slate-200 focus:border-brand-primary focus:ring-brand-primary/20"
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>

                            {capsLockOn && (
                                <p className="text-xs font-medium text-amber-700">Caps Lock is on.</p>
                            )}
                        </div>

                        {errorMsg && (
                            <div
                                id="login-error"
                                role="alert"
                                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
                            >
                                <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="border-t border-slate-100 pt-4 space-y-3">
                        <p className="text-xs text-slate-500">
                            Forgot the password? Ask the clinic administrator to reset it.
                        </p>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-primary"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            Back to patient booking
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    )
}