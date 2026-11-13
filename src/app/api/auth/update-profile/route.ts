import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { verifyToken, COOKIE_NAME } from '@/lib/jwt';

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { fullName, phone, is2FAEnabled } = body;

    const dataToUpdate: any = {};
    if (typeof fullName === 'string') dataToUpdate.full_name = fullName.trim();
    if (typeof phone === 'string') dataToUpdate.phone = phone.trim();
    if (typeof is2FAEnabled === 'boolean') dataToUpdate.is_2fa_enabled = is2FAEnabled;

    const updated = await prisma.users.update({
      where: { id: payload.userId },
      data: dataToUpdate,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updated.id,
        email: updated.email,
        fullName: updated.full_name,
        phone: updated.phone,
        role: updated.role,
        is2FAEnabled: updated.is_2fa_enabled,
      },
    });
  } catch (error: any) {
    console.error('[Update Profile Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update profile' },
      { status: 500 }
    );
  }
}

