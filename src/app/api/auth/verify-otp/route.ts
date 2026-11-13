import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signToken, COOKIE_NAME } from '@/lib/jwt';
import { sendEmail } from '@/lib/mail';
import { getWelcomeEmail } from '@/lib/email-templates';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp, type = 'signup' } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and verification code are required' },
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

    if (type === 'signup') {
      if (!user.verification_otp || user.verification_otp !== otpClean) {
        return NextResponse.json(
          { error: 'Invalid verification code. Please check and try again.' },
          { status: 400 }
        );
      }

      if (user.verification_expires_at && user.verification_expires_at < new Date()) {
        return NextResponse.json(
          { error: 'Verification code has expired. Please request a new code.' },
          { status: 400 }
        );
      }

      // Mark verified and clear OTP
      const updatedUser = await prisma.users.update({
        where: { id: user.id },
        data: {
          email_verified: true,
          verification_otp: null,
          verification_expires_at: null,
          last_login_at: new Date(),
        },
      });

      // Generate JWT session token
      const token = await signToken({
        userId: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        fullName: updatedUser.full_name,
      });

      // Store in DB session table
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await prisma.user_sessions.create({
        data: {
          user_id: updatedUser.id,
          token,
          expires_at: expiresAt,
        },
      });

      // Send Welcome Email asynchronously
      const welcome = getWelcomeEmail({ fullName: updatedUser.full_name || undefined });
      sendEmail({ to: updatedUser.email, subject: welcome.subject, html: welcome.html }).catch(() => {});

      const safeUser = {
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.full_name,
        phone: updatedUser.phone,
        role: updatedUser.role,
        isAdmin: updatedUser.role === 'ADMIN' || updatedUser.email === 'admin@merchantwealth.in',
      };

      const response = NextResponse.json({
        success: true,
        message: 'Account verified successfully',
        user: safeUser,
        token,
      });

      response.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    } else if (type === 'recovery') {
      if (!user.reset_otp || user.reset_otp !== otpClean) {
        return NextResponse.json(
          { error: 'Invalid reset code. Please check and try again.' },
          { status: 400 }
        );
      }

      if (user.reset_expires_at && user.reset_expires_at < new Date()) {
        return NextResponse.json(
          { error: 'Reset code has expired. Please request a new one.' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Code verified successfully. Please enter your new password.',
      });
    }

    return NextResponse.json({ error: 'Invalid verification type' }, { status: 400 });
  } catch (error: any) {
    console.error('[Verify OTP Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Verification failed' },
      { status: 500 }
    );
  }
}

