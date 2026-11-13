import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, ArrowRight, CheckCircle, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";

export default function AuthPage() {
  const searchParams = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    if (searchParams.get('view') === 'signup') {
      setIsLogin(false);
    }
  }, [searchParams]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');

  // Forgot Password State
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(0); // 0: Email, 1: OTP, 2: New Password
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Signup OTP State
  const [signupStep, setSignupStep] = useState(0); // 0: Form, 1: OTP
  const [signupOtp, setSignupOtp] = useState('');

  const { signIn, signUp, user, refreshProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const resetForgotState = () => {
    setForgotStep(0);
    setForgotEmail('');
    setOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    setLoading(false);
  };

  const handleSendOtp = async () => {
    if (!forgotEmail) return;
    setLoading(true);
    try {
      const emailTrimmed = forgotEmail.trim();
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailTrimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reset code');

      setForgotStep(1);
      toast({
        title: "Security code sent",
        description: `We've sent a 6-digit code to ${emailTrimmed}. Enter it below to proceed.`,
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message || "Failed to send reset email" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      const emailTrimmed = forgotEmail.trim();
      const tokenTrimmed = otp.trim();

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailTrimmed, otp: tokenTrimmed, type: 'recovery' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid or expired code');

      setForgotStep(2);
      toast({ title: "Verified", description: "Please create your new password." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Verification failed", description: err.message || "Invalid or expired code" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (newPassword !== confirmNewPassword) {
      toast({ variant: "destructive", title: "Passwords do not match", description: "Please ensure both passwords match." });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim(), otp: otp.trim(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');

      toast({ title: "Success", description: "Password updated successfully. Please sign in with your new password." });
      setForgotPasswordOpen(false);
      resetForgotState();
      setIsLogin(true);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.documentElement.classList.remove('dark');

    const search = typeof window !== 'undefined' ? window.location.search : '';
    if (search.includes('reset=true')) {
      const emailParam = searchParams.get('email');
      if (emailParam) setForgotEmail(emailParam);
      setForgotPasswordOpen(true);
      setForgotStep(1);
    }

    if (user && !forgotPasswordOpen) {
      const redirectUrl = searchParams.get('redirect');
      if (user.user_metadata?.role?.toLowerCase() === 'admin' || user.email === 'admin@merchantwealth.in') {
        router.push(redirectUrl || '/admin');
      } else {
        router.push(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/dashboard');
      }
    }
  }, [user, router, forgotPasswordOpen, searchParams]);

  const handleVerifySignup = async () => {
    setLoading(true);
    try {
      const targetEmail = (confirmationEmail || email).trim();
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: targetEmail, otp: signupOtp.trim(), type: 'signup' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');

      toast({ title: "Account verified!", description: "Welcome to Merchant Wealth." });
      setSignupStep(0);
      setSignupOtp('');
      await refreshProfile();
      router.push('/dashboard');
    } catch (err: any) {
      toast({ variant: "destructive", title: "Verification failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setError('');
    setSignupStep(0);
    setSignupOtp('');
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        const result = await signIn(email, password);
        if (result.error) {
          setError(result.error.message);
        } else if (result.requiresOtp) {
          setConfirmationEmail(email);
          setSignupStep(1);
          toast({ title: "Verification required", description: "Enter the 6-digit code sent to your email." });
        } else {
          toast({ title: "Welcome back!", description: "Successfully signed in." });
          await refreshProfile();
          const redirectUrl = searchParams.get('redirect');
          if (result.role === 'admin' || email === 'admin@merchantwealth.in') {
            router.push(redirectUrl || '/admin');
          } else {
            router.push(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/dashboard');
          }
        }
      } else {
        if (!fullName.trim()) throw new Error('Full name is required');
        if (password.length < 6) throw new Error('Password must be at least 6 characters');
        if (password !== confirmPassword) throw new Error('Passwords do not match');

        const { error } = await signUp(email, password, fullName);
        if (error) {
          setError(error.message);
        } else {
          setConfirmationEmail(email);
          setSignupStep(1);
          toast({ title: "Verification code sent", description: "Check your email for the 6-digit code." });
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const resendConfirmation = async () => {
    const targetEmail = confirmationEmail || email;
    if (!targetEmail) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, type: 'signup' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to resend code');
      toast({ title: "Code sent", description: "Check your email inbox and spam folder." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen grid lg:grid-cols-2 font-sans">
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2 text-center">
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 relative flex items-center justify-center bg-white shadow-sm p-4 rounded-[10px] border border-gray-100">
                <Image src="/images/logo.png" alt="Merchant Wealth Logo" fill className="object-contain p-2" priority />
              </div>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
            <p className="text-muted-foreground">
              {isLogin ? 'Enter your credentials to access your portfolio.' : 'Enter your information to get started.'}
            </p>
          </div>

          <form onSubmit={handleAuth}>
            {/* Full Name Field */}
            {!isLogin && (
              <div className="space-y-2 p-1 mb-4">
                <Label htmlFor="fullname">Full Name</Label>
                <Input
                  id="fullname"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2 p-1 mb-4">
              <Label htmlFor="email">{isLogin ? 'Email or Admin Username' : 'Email Address'}</Label>
              <Input
                id="email"
                type="text"
                placeholder={isLogin ? 'name@example.com or admin' : 'name@example.com'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2 p-1 mb-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotPasswordOpen(true);
                    }}
                    className="text-xs text-primary hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                </Button>
              </div>
            </div>

            {/* Confirm Password Field */}
            {!isLogin && (
              <div className="space-y-2 p-1 mb-4">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>
            )}

            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full transition-all duration-300" disabled={loading} size="lg">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <span className="flex items-center">
                  {isLogin ? 'Sign In' : 'Create Account'}
                </span>
              )}
              {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>

            <div className="text-center text-sm mt-4">
              <span className="text-muted-foreground">{isLogin ? "Don't have an account? " : "Already have an account? "}</span>
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); resetForm(); }}
                className="font-semibold text-primary hover:underline transition-colors"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          </form>

          {/* Forgot Password Modal */}
          <Dialog open={forgotPasswordOpen} onOpenChange={(open) => { setForgotPasswordOpen(open); if (!open) resetForgotState(); }}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-center">
                  {forgotStep === 0 && "Reset Password"}
                  {forgotStep === 1 && "Security Code"}
                  {forgotStep === 2 && "New Password"}
                </DialogTitle>
                <DialogDescription className="text-center">
                  {forgotStep === 0 && "Enter your email to receive a 6-digit verification code."}
                  {forgotStep === 1 && `We sent a 6-digit code to ${forgotEmail}. Enter it below.`}
                  {forgotStep === 2 && "Create a secure new password for your account."}
                </DialogDescription>
              </DialogHeader>

              <div className="py-4 space-y-4">
                {/* Step 0: Email Input */}
                {forgotStep === 0 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="forgot-email">Email Address</Label>
                      <Input
                        id="forgot-email"
                        placeholder="name@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" onClick={handleSendOtp} disabled={loading || !forgotEmail}>
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send 6-Digit Code"}
                    </Button>
                  </div>
                )}

                {/* Step 1: OTP Input */}
                {forgotStep === 1 && (
                  <div className="space-y-6 flex flex-col items-center">
                    <InputOTP maxLength={6} value={otp} onChange={(value) => setOtp(value)}>
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator />
                      <InputOTPGroup>
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                    <div className="flex flex-col gap-2 w-full">
                      <Button className="w-full" onClick={handleVerifyOtp} disabled={loading || otp.length < 6}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify Code"}
                      </Button>
                      <Button variant="ghost" onClick={() => setForgotStep(0)} className="text-xs text-muted-foreground">
                        Change Email
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 2: New Password Input */}
                {forgotStep === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <div className="relative">
                        <Input
                          id="new-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Min 6 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          minLength={6}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-new-password">Confirm Password</Label>
                      <Input
                        id="confirm-new-password"
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                      />
                    </div>
                    <Button className="w-full" onClick={handleUpdatePassword} disabled={loading || newPassword.length < 6}>
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Reset Password"}
                    </Button>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Signup Verification Modal */}
          <Dialog open={signupStep === 1} onOpenChange={(open) => { if (!open) setSignupStep(0); }}>
            <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-center">Verify Your Account</DialogTitle>
                <DialogDescription className="text-center">
                  We sent a 6-digit code to <strong>{confirmationEmail || email}</strong>.<br />
                  Enter it below to confirm your account.
                </DialogDescription>
              </DialogHeader>

              <div className="py-2 space-y-6 flex flex-col items-center">
                <InputOTP maxLength={6} value={signupOtp} onChange={(value) => setSignupOtp(value)}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>

                <div className="flex flex-col gap-3 w-full">
                  <Button onClick={handleVerifySignup} disabled={loading || signupOtp.length < 6} className="w-full">
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify & Sign In"}
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={resendConfirmation} disabled={loading} className="w-full">
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Resend Code"}
                    </Button>
                    <Button variant="ghost" onClick={() => setSignupStep(0)} className="w-full">
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="hidden lg:flex flex-col justify-between bg-primary text-white p-10 relative overflow-hidden">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-secondary rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-accent rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-96 h-96 bg-secondary-light rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-40 right-10 w-80 h-80 bg-primary-light rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>

        <div className="absolute inset-0 bg-primary/30"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=2664&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,94,89,0.2),transparent_70%)]"></div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 relative bg-white rounded-[10px] flex items-center justify-center p-1.5 shadow-sm">
            <Image src="/images/logo.png" alt="Merchant Wealth Logo" fill className="object-contain p-1" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-wide">Merchant Wealth</span>
            <span className="text-[10px] text-white/80">AMFI Regd. Mutual Fund Distributor</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="backdrop-blur-md bg-white/5 border border-white/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <blockquote className="space-y-4 relative">
              <p className="text-lg font-medium leading-relaxed text-zinc-100">
                &ldquo;Financial freedom is available to those who learn about it and work for it. We provide the expertise to guide your journey.&rdquo;
              </p>
              <footer className="text-teal-400 text-sm font-semibold tracking-wide flex items-center gap-2">
                <div className="h-px w-8 bg-teal-400/50"></div>
                Merchant Wealth Philosophy
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}
