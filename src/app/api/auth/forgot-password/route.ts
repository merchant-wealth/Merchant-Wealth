import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/mail';
import { getPasswordResetEmail } from '@/lib/email-templates';
import { getSiteURL } from '@/lib/auth-url';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }

    const emailClean = email.trim().toLowerCase();
    const user = await prisma.users.findUnique({
      where: { email: emailClean },
    });

    // Do not reveal whether user exists to prevent email enumeration, but if they exist, send code!
    if (user && user.is_active) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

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

      const mailRes = await sendEmail({
        to: emailClean,
        subject: emailData.subject,
        html: emailData.html,
      });

      console.log(`[Forgot Password] Password reset email dispatched to ${emailClean} (Sent: ${mailRes.success})`);
    }

    return NextResponse.json({
      success: true,
      message: 'If an account exists with this email, a 6-digit reset code has been sent.',
    });
  } catch (error: any) {
    console.error('[Forgot Password Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process password reset' },
      { status: 500 }
    );
  }
}

