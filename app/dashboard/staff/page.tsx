"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, KeyRound, RefreshCw, UserPlus } from "lucide-react"

interface Staff {
    id: number;
    name: string;
    email: string;
    role: "ADMIN" | "RECEPTION";
    is_active: boolean;
    createdAt: string;
}

// Random 12-character password without look-alike characters (0/O, 1/l/I)
function generatePassword(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const bytes = crypto.getRandomValues(new Uint8Array(12));
    return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

const inputClass =
    "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20";

export default function StaffPage() {
    const router = useRouter();
    const [staff, setStaff] = useState<Staff[]>([]);
    const [meId, setMeId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [errorMsg, setErrorMsg] = useState<string>("");
    const [successMsg, setSuccessMsg] = useState<string>("");

    const [name, setName] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [role, setRole] = useState<"RECEPTION" | "ADMIN">("RECEPTION");
    const [isSaving, setIsSaving] = useState<boolean>(false);

    const [resetId, setResetId] = useState<number | null>(null);
    const [resetPassword, setResetPassword] = useState<string>("");
    const [busyId, setBusyId] = useState<number | null>(null);

    useEffect(() => {
        async function load() {
            try {
                const [meRes, listRes] = await Promise.all([
                    fetch("/api/auth/me", { cache: "no-store" }),
                    fetch("/api/staff", { cache: "no-store" }),
                ]);

                if (meRes.status === 401 || listRes.status === 401) {
                    router.replace("/login");
                    return;
                }
                if (listRes.status === 403) {
                    router.replace("/dashboard");
                    return;
                }

                const me = await meRes.json();
                const list = await listRes.json();
                if (!listRes.ok) {
                    setErrorMsg(list.error || "Could not load staff.");
                    return;
                }
                setMeId(me.user?.id ?? null);
                setStaff(list);
            } catch {
                setErrorMsg("Network error while loading staff.");
            } finally {
                setIsLoading(false);
            }
        }

        load();
    }, [router]);

    async function handleCreate(e: React.SyntheticEvent) {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        if (!name.trim() || !email.trim() || !password) {
            setErrorMsg("Please fill in the name, email and password.");
            return;
        }

        setIsSaving(true);
        try {
            const res = await fetch("/api/staff", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, role }),
            });
            const data = await res.json();

            if (res.status === 401) {
                router.replace("/login");
                return;
            }
            if (!res.ok) {
                setErrorMsg(data.error || "Could not create the account.");
                return;
            }

            setStaff((prev) => [...prev, data]);
            setSuccessMsg(
                `Account created for ${data.name}. Give them the temporary password in person.`
            );
            setName("");
            setEmail("");
            setPassword("");
            setRole("RECEPTION");
        } catch {
            setErrorMsg("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }

    async function updateStaff(
        id: number,
        patch: { is_active?: boolean; role?: string; password?: string },
        doneMessage: string
    ) {
        setErrorMsg("");
        setSuccessMsg("");
        setBusyId(id);
        try {
            const res = await fetch(`/api/staff/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patch),
            });
            const data = await res.json();

            if (res.status === 401) {
                router.replace("/login");
                return;
            }
            if (!res.ok) {
                setErrorMsg(data.error || "Could not update the account.");
                return;
            }

            setStaff((prev) => prev.map((s) => (s.id === id ? data : s)));
            setSuccessMsg(doneMessage);
            return true;
        } catch {
            setErrorMsg("Network error. Please try again.");
        } finally {
            setBusyId(null);
        }
    }

    async function handleResetPassword(user: Staff) {
        if (resetPassword.length < 8) {
            setErrorMsg("The new password must be at least 8 characters.");
            return;
        }
        const ok = await updateStaff(
            user.id,
            { password: resetPassword },
            `Password reset for ${user.name}. Give them the new password in person.`
        );
        if (ok) {
            setResetId(null);
            setResetPassword("");
        }
    }

    return (
        <main className="min-h-screen bg-surface-bg py-8 px-4">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Staff accounts</h1>
                        <p className="text-xs text-slate-500 mt-1">
                            Create logins for reception staff and switch them off when they leave.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to dashboard
                    </Link>
                </div>

                {/* Add staff */}
                <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-brand-primary" />
                        Add a staff member
                    </h2>

                    <form onSubmit={handleCreate} className="space-y-4" noValidate>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                                <label htmlFor="staff-name" className="block text-xs font-semibold text-slate-700">
                                    Full name
                                </label>
                                <input
                                    id="staff-name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Sara Al-Rashed"
                                    autoComplete="off"
                                    className={inputClass}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="staff-email" className="block text-xs font-semibold text-slate-700">
                                    Email
                                </label>
                                <input
                                    id="staff-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="sara@alnoor.clinic"
                                    autoComplete="off"
                                    className={inputClass}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="staff-password" className="block text-xs font-semibold text-slate-700">
                                    Temporary password
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        id="staff-password"
                                        type="text"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="At least 8 characters"
                                        autoComplete="new-password"
                                        className={inputClass}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setPassword(generatePassword())}
                                        className="shrink-0 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary"
                                    >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        Generate
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="staff-role" className="block text-xs font-semibold text-slate-700">
                                    Role
                                </label>
                                <select
                                    id="staff-role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as "RECEPTION" | "ADMIN")}
                                    className={inputClass}
                                >
                                    <option value="RECEPTION">Reception: manages appointments</option>
                                    <option value="ADMIN">Admin: also manages staff accounts</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-sm"
                        >
                            {isSaving ? "Creating..." : "Create account"}
                        </button>
                    </form>

                    {errorMsg && (
                        <p role="alert" className="text-xs font-medium text-red-600">
                            {errorMsg}
                        </p>
                    )}
                    {successMsg && (
                        <p role="status" className="text-xs font-medium text-emerald-700">
                            {successMsg}
                        </p>
                    )}
                </section>

                {/* Staff list */}
                <section className="bg-white rounded-2xl border border-slate-200 p-5">
                    <h2 className="text-sm font-bold text-slate-900 mb-2">All staff</h2>

                    {isLoading ? (
                        <p className="text-xs text-slate-500 py-6 text-center">Loading staff...</p>
                    ) : staff.length === 0 ? (
                        <p className="text-xs text-slate-500 py-6 text-center">No staff accounts yet.</p>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {staff.map((user) => {
                                const isMe = user.id === meId;
                                const busy = busyId === user.id;

                                return (
                                    <div key={user.id} className="py-4 space-y-3">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                            <div className="space-y-0.5">
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {user.name}
                                                    {isMe && (
                                                        <span className="ml-2 text-xs font-medium text-slate-500">(you)</span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-slate-500">{user.email}</p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                        user.role === "ADMIN"
                                                            ? "bg-brand-tint text-brand-primary"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}
                                                >
                                                    {user.role === "ADMIN" ? "Admin" : "Reception"}
                                                </span>
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                                        user.is_active
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-red-50 text-red-700"
                                                    }`}
                                                >
                                                    {user.is_active ? "Active" : "Deactivated"}
                                                </span>

                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        setResetId(resetId === user.id ? null : user.id);
                                                        setResetPassword("");
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-brand-tint hover:text-brand-primary disabled:opacity-60"
                                                >
                                                    <KeyRound className="w-3.5 h-3.5" />
                                                    Reset password
                                                </button>

                                                {!isMe && (
                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            updateStaff(
                                                                user.id,
                                                                { is_active: !user.is_active },
                                                                user.is_active
                                                                    ? `${user.name} can no longer log in.`
                                                                    : `${user.name} can log in again.`
                                                            )
                                                        }
                                                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium disabled:opacity-60 ${
                                                            user.is_active
                                                                ? "border-slate-200 text-slate-700 hover:text-red-600 hover:border-red-200"
                                                                : "border-brand-primary text-brand-primary hover:bg-brand-tint"
                                                        }`}
                                                    >
                                                        {user.is_active ? "Deactivate" : "Activate"}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {resetId === user.id && (
                                            <div className="flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3">
                                                <input
                                                    type="text"
                                                    value={resetPassword}
                                                    onChange={(e) => setResetPassword(e.target.value)}
                                                    placeholder="New password (8+ characters)"
                                                    autoComplete="new-password"
                                                    aria-label={`New password for ${user.name}`}
                                                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-brand-primary"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setResetPassword(generatePassword())}
                                                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:text-brand-primary"
                                                >
                                                    Generate
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() => handleResetPassword(user)}
                                                    className="px-3 py-2 rounded-lg bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white text-xs font-semibold"
                                                >
                                                    Save password
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    )
}