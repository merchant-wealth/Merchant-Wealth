import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { verifyToken, COOKIE_NAME } from '@/lib/jwt';

export async function GET(request: Request) {
  try {
    // 1. Get token from cookies or Authorization header
    const cookieStore = await cookies();
    let token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      const authHeader = request.headers.get('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const payload = await verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Load fresh user data from database
    const user = await prisma.users.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        role: true,
        is_active: true,
        email_verified: true,
        is_2fa_enabled: true,
        created_at: true,
      },
    });

    if (!user || !user.is_active) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      isAdmin: user.role === 'ADMIN' || user.email === 'admin@merchantwealth.in',
      createdAt: user.created_at,
    };

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error: any) {
    console.error('[Auth Me Error]:', error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}

