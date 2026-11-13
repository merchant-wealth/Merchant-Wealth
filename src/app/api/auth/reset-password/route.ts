import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp, newPassword } = body;

    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { error: 'Email, code, and new password are required' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    const emailClean = email.trim().toLowerCase();
    const otpClean = otp.trim();

    const user = await prisma.users.findUnique({
      where: { email: emailClean },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!user.reset_otp || user.reset_otp !== otpClean) {
      return NextResponse.json(
        { error: 'Invalid reset code. Please check and try again.' },
        { status: 400 }
      );
    }

    if (user.reset_expires_at && user.reset_expires_at < new Date()) {
      return NextResponse.json(
        { error: 'Reset code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset OTP
    await prisma.users.update({
      where: { id: user.id },
      data: {
        password_hash: hashedPassword,
        reset_otp: null,
        reset_expires_at: null,
      },
    });

    // Invalidate existing sessions for security
    await prisma.user_sessions.deleteMany({
      where: { user_id: user.id },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Password has been updated successfully. Please sign in with your new password.',
    });
  } catch (error: any) {
    console.error('[Reset Password Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Password update failed' },
      { status: 500 }
    );
  }
}

