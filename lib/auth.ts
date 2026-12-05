export const SESSION_COOKIE = "reception_session";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours, in seconds

export type SessionUser = { userId: number; role: string };

const encoder = new TextEncoder();

function getSecret(): string {
    const secret = process.env.AUTH_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error("AUTH_SECRET is missing or too short.");
    }
    return secret;
}

async function hmacHex(message: string): Promise<string> {
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(getSecret()),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
    return Array.from(new Uint8Array(sig))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

function safeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

// Token format: userId.role.expires.signature
export async function createSessionToken(user: { id: number; role: string }): Promise<string> {
    const expires = Date.now() + SESSION_MAX_AGE * 1000;
    const payload = `${user.id}.${user.role}.${expires}`;
    const sig = await hmacHex(`session:${payload}`);
    return `${payload}.${sig}`;
}

// Returns who the token belongs to, or null if it is missing, expired or tampered with.
export async function readSession(token: string | undefined): Promise<SessionUser | null> {
    if (!token) return null;

    const parts = token.split(".");
    if (parts.length !== 4) return null;

    const [idStr, role, expiresStr, sig] = parts;
    const userId = Number(idStr);
    const expires = Number(expiresStr);

    if (!Number.isInteger(userId) || userId <= 0) return null;
    if (!role || !expires || expires < Date.now()) return null;

    try {
        const expected = await hmacHex(`session:${idStr}.${role}.${expiresStr}`);
        return safeEqual(sig, expected) ? { userId, role } : null;
    } catch {
        return null; // fail closed if the secret is missing
    }
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
    return (await readSession(token)) !== null;
}