export const SESSION_COOKIE = "reception_session";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours, in seconds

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

export async function passwordMatches(input: string): Promise<boolean> {
    const expected = process.env.RECEPTION_PASSWORD;
    if (!expected) throw new Error("RECEPTION_PASSWORD is not set.");
    const [a, b] = await Promise.all([hmacHex(`pw:${input}`), hmacHex(`pw:${expected}`)]);
    return safeEqual(a, b);
}

export async function createSessionToken(): Promise<string> {
    const expires = Date.now() + SESSION_MAX_AGE * 1000;
    const sig = await hmacHex(`session:${expires}`);
    return `${expires}.${sig}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
    if (!token) return false;
    const [expiresStr, sig] = token.split(".");
    const expires = Number(expiresStr);
    if (!expires || !sig || expires < Date.now()) return false;
    try {
        return safeEqual(sig, await hmacHex(`session:${expires}`));
    } catch {
        return false; // fail closed if the secret is missing
    }
}