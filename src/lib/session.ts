import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import "server-only";
console.log("[session.ts] SESSION_SECRET loaded:", process.env.SESSION_SECRET);

const secretKey = process.env.SESSION_SECRET;
// If secretKey is undefined, the next line will fail.
const key = new TextEncoder().encode(secretKey);

// Type for the session payload stored in the cookie
type SessionPayload = {
  userId: string;
  email: string;
  accessToken: string; // The JWT from our Go backend
  expiresAt: Date;
};

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d") // The cookie itself expires in 30 days
    .sign(key);
}

export async function decrypt(
  session: string | undefined = ""
): Promise<SessionPayload | null> {
  if (!session) return null;
  try {
    const { payload } = await jwtVerify(session, key, {
      algorithms: ["HS256"],
    });
    return payload as SessionPayload;
  } catch (error) {
    console.error("Failed to verify session:", error);
    return null;
  }
}

export async function createSession(
  userId: string,
  email: string,
  accessToken: string
) {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  const session = await encrypt({ userId, email, accessToken, expiresAt });

  const cookie = await cookies();
  cookie.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const sessionValue = await cookies().then(
    (cookie) => cookie.get("session")?.value
  );

  const session = await decrypt(sessionValue);
  return session;
}

export async function deleteSession() {
  const cookie = await cookies();
  cookie.delete("session");
  redirect("/login");
}

export async function getAuthToken(): Promise<string | null> {
  const session = await getSession();
  return session?.accessToken ?? null;
}
