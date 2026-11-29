import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

const JWT_SECRET_STR = process.env.JWT_SECRET || process.env.SESSION_SECRET || 'my_gurukul_franchise_portal_secure_secret_key_2026';
const JWT_SECRET = new TextEncoder().encode(JWT_SECRET_STR);
const COOKIE_NAME = 'franchise-session';

export interface FranchiseSession {
  franchiseId: string;
  franchiseCode: string;
  name: string;
  email: string;
}

export async function comparePassword(password: string, hash: string) {
  return await bcrypt.compare(password, hash);
}

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, 10);
}

export async function signFranchiseToken(payload: FranchiseSession) {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

export async function verifyFranchiseToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, { algorithms: ['HS256'] });
    return payload as unknown as FranchiseSession;
  } catch {
    return null;
  }
}

export async function setFranchiseCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

export async function clearFranchiseCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getFranchiseSession(): Promise<FranchiseSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifyFranchiseToken(token);
}

