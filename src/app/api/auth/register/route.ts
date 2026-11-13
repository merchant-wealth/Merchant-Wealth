import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { sendEmail } from '@/lib/mail';
import { getSignupVerificationEmail } from '@/lib/email-templates';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, phone } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const emailClean = email.trim().toLowerCase();
    if (!emailClean.includes('@') || !emailClean.includes('.')) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Generate 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    const existingUser = await prisma.users.findUnique({
      where: { email: emailClean },
    });

    if (existingUser) {
      if (existingUser.email_verified) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Please log in.' },
          { status: 409 }
        );
      }

      // Existing unverified user: update password and send fresh OTP
      const hashedPassword = await bcrypt.hash(password, 10);
      await prisma.users.update({
        where: { id: existingUser.id },
        data: {
          password_hash: hashedPassword,
          full_name: fullName ? fullName.trim() : existingUser.full_name,
          phone: phone || existingUser.phone,
          verification_otp: otp,
          verification_expires_at: expiresAt,
        },
      });
    } else {
      // New user
      const hashedPassword = await bcrypt.hash(password, 10);
      const isFirstUser = (await prisma.users.count()) === 0;

      await prisma.users.create({
        data: {
          email: emailClean,
          password_hash: hashedPassword,
          full_name: fullName ? fullName.trim() : null,
          phone: phone || null,
          role: isFirstUser || emailClean === 'admin@merchantwealth.in' ? 'ADMIN' : 'USER',
          email_verified: false,
          verification_otp: otp,
          verification_expires_at: expiresAt,
        },
      });
    }

    // Send Luxury Verification Email
    const emailData = getSignupVerificationEmail({
      fullName,
      otpCode: otp,
    });

    const mailRes = await sendEmail({
      to: emailClean,
      subject: emailData.subject,
      html: emailData.html,
    });

    console.log(`[Auth Register] Verification email dispatched to ${emailClean} (Sent: ${mailRes.success})`);

    return NextResponse.json({
      success: true,
      message: 'Verification code sent to your email address.',
      email: emailClean,
      requiresOtp: true,
    });
  } catch (error: any) {
    console.error('[Auth Register Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Registration failed' },
      { status: 500 }
    );
  }
}

