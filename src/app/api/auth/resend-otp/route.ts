import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/mail';
import { getSignupVerificationEmail, getPasswordResetEmail } from '@/lib/email-templates';
import { getSiteURL } from '@/lib/auth-url';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, type = 'signup' } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const emailClean = email.trim().toLowerCase();
    const user = await prisma.users.findUnique({
      where: { email: emailClean },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    if (type === 'signup') {
      await prisma.users.update({
        where: { id: user.id },
        data: {
          verification_otp: otp,
          verification_expires_at: expiresAt,
        },
      });

      const emailData = getSignupVerificationEmail({
        fullName: user.full_name || undefined,
        otpCode: otp,
      });

      await sendEmail({
        to: emailClean,
        subject: emailData.subject,
        html: emailData.html,
      });

      console.log(`[Resend OTP Signup] Verification code dispatched to ${emailClean}`);
    } else {
      await prisma.users.update({
        where: { id: user.id },
        data: {
          reset_otp: otp,
          reset_expires_at: expiresAt,
        },
      });

      const resetUrl = `${getSiteURL()}auth?reset=true&email=${encodeURIComponent(emailClean)}`;
      const emailData = getPasswordResetEmail({
        fullName: user.full_name || undefined,
        otpCode: otp,
        resetUrl,
      });

      await sendEmail({
        to: emailClean,
        subject: emailData.subject,
        html: emailData.html,
      });

      console.log(`[Resend OTP Reset] Reset code dispatched to ${emailClean}`);
    }

    return NextResponse.json({
      success: true,
      message: 'A new 6-digit code has been sent to your email.',
    });
  } catch (error: any) {
    console.error('[Resend OTP Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to resend code' },
      { status: 500 }
    );
  }
}

