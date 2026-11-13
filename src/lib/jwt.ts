import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || process.env.AUTH_SECRET || 'merchant-wealth-secure-auth-jwt-secret-key-2026'
);

export const COOKIE_NAME = 'mw_session';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  fullName?: string | null;
}

export async function signToken(payload: TokenPayload, expiresIn: string = '7d'): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string,
      fullName: payload.fullName as string | null | undefined,
    };
  } catch (error) {
    return null;
  }
}

