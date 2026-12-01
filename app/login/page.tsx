"use client"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Lock } from "lucide-react"

export default function LoginPage() {
    const router = useRouter();
    const [password, setPassword] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [errorMsg, setErrorMsg] = useState<string>("");

    async function handleLogin(e: React.SyntheticEvent) {
        e.preventDefault();
        setErrorMsg("");

        if (!password) {
            setErrorMsg("Please enter the password.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });
            const data = await res.json();

            if (!res.ok) {
                setErrorMsg(data.error || "Could not log in.");
                return;
            }

            router.replace("/dashboard");
        } catch {
            setErrorMsg("Network error. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="min-h-screen bg-surface-bg py-10 px-4">
            <div className="max-w-sm mx-auto bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-brand-tint text-brand-primary flex items-center justify-center">
                        <Lock className="w-4 h-4" />
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-slate-900">Reception Login</h1>
                        <p className="text-xs text-slate-500">Al-Noor Clinic</p>
                    </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-3">
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoFocus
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
                        {isSubmitting ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-primary"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to patient booking
                </Link>
            </div>
        </main>
    )
}