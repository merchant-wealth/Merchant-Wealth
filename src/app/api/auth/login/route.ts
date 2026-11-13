import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken, COOKIE_NAME } from '@/lib/jwt';
import { sendEmail } from '@/lib/mail';
import { getSignupVerificationEmail } from '@/lib/email-templates';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email/Username and password are required' },
        { status: 400 }
      );
    }

    const inputIdentifier = email.trim().toLowerCase();

    // Look up by email or by username match
    let user = await prisma.users.findUnique({
      where: { email: inputIdentifier },
    });

    if (!user) {
      // Check if it's an admin username without @ (e.g., "merchantwealth.admin")
      const candidateEmail = `${inputIdentifier}@merchantwealth.in`;
      user = await prisma.users.findUnique({
        where: { email: candidateEmail },
      });
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (!user.is_active) {
      return NextResponse.json(
        { error: 'This account has been deactivated. Please contact support.' },
        { status: 403 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // If user's email is not verified yet, send fresh OTP and require verification
    if (!user.email_verified && user.role !== 'ADMIN') {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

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
      sendEmail({ to: user.email, subject: emailData.subject, html: emailData.html }).catch(() => {});

      return NextResponse.json({
        requiresOtp: true,
        email: user.email,
        message: 'Please confirm your email address. A 6-digit code has been sent.',
      });
    }

    // Generate JWT token
    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      fullName: user.full_name,
    });

    // Save session in database
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.user_sessions.create({
      data: {
        user_id: user.id,
        token,
        expires_at: expiresAt,
      },
    });

    // Update last login
    await prisma.users.update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    });

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      isAdmin: user.role === 'ADMIN' || user.email === 'admin@merchantwealth.in',
    };

    const response = NextResponse.json({
      success: true,
      message: 'Signed in successfully',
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
  } catch (error: any) {
    console.error('[Auth Login Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Login failed' },
      { status: 500 }
    );
  }
}

