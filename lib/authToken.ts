// Derives an irreversible cookie token from the password (Web Crypto — works on edge and node).
export async function authTokenFor(password: string): Promise<string> {
  const data = new TextEncoder().encode("creator-tracker-v1:" + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const AUTH_COOKIE = "ct_auth";
