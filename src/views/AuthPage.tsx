import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, ArrowRight, CheckCircle, Mail, AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSiteURL } from '@/lib/auth-url';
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
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');

  // Forgot Password State
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState(0); // 0: Email, 1: OTP, 2: New Password
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const { signIn } = useAuth(); // Removed unused 'user' and 'signUp' destructuring if not directly used or use standard Supabase client directly for signup to keep custom strict logic
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  // Forgot Password Logic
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
      const redirectUrl = `${getSiteURL()}auth?reset=true`;

      // 1. Trigger Supabase official password reset
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(emailTrimmed, {
        redirectTo: redirectUrl,
      });

      if (resetError) {
        // Fallback to signInWithOtp if configured
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: emailTrimmed,
          options: { shouldCreateUser: false }
        });
        if (otpError) throw resetError;
      }

      setForgotStep(1);
      toast({
        title: "Reset link & code sent",
        description: "Check your email inbox and spam folder. Click the reset link or enter your 6-digit code below.",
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

      // Verify OTP using type "recovery" (official for password reset)
      const { error: recError } = await supabase.auth.verifyOtp({
        email: emailTrimmed,
        token: tokenTrimmed,
        type: 'recovery',
      });

      if (recError) {
        // Fallback to type "email" if sent via OTP signin
        const { error: emError } = await supabase.auth.verifyOtp({
          email: emailTrimmed,
          token: tokenTrimmed,
          type: 'email',
        });
        if (emError) throw recError;
      }

      setForgotStep(2);
      toast({ title: "Verified", description: "Please enter your new password." });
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
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      // Sign out to force re-login with new password
      await supabase.auth.signOut();

      toast({ title: "Success", description: "Password updated successfully. Please sign in with your new password." });
      setForgotPasswordOpen(false);
      resetForgotState();
      setIsLogin(true); // Ensure we are on the login form
      // router.push('/auth'); // Already here
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const [isRecoverySession, setIsRecoverySession] = useState(false);

  useEffect(() => {
    // Force light mode on auth page
    document.documentElement.classList.remove('dark');

    // 1. Detect password recovery link from email
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const isRecovery = hash.includes('type=recovery') || search.includes('reset=true');

    if (isRecovery) {
      setIsRecoverySession(true);
      setForgotPasswordOpen(true);
      setForgotStep(2);
    }

    // 2. Listen to PASSWORD_RECOVERY auth event
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true);
        setForgotPasswordOpen(true);
        setForgotStep(2);
      }
    });

    // 3. Normal redirect if logged in and not resetting password
    if (user && !forgotPasswordOpen && !isRecovery && !isRecoverySession) {
      const is2FAEnabled = user.user_metadata?.is_2fa_enabled;
      const isVerified = sessionStorage.getItem("2fa_verified") === "true";

      if (is2FAEnabled && !isVerified) {
        setShow2FA(true);
      } else {
        router.push('/dashboard');
      }
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [user, router, forgotPasswordOpen, isRecoverySession]);

  // Signup OTP State
  const [signupStep, setSignupStep] = useState(0); // 0: Form, 1: OTP
  const [signupOtp, setSignupOtp] = useState('');

  // 2FA State
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorOtp, setTwoFactorOtp] = useState('');

  const handleVerifySignup = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: (confirmationEmail || email).trim(),
        token: signupOtp.trim(),
        type: 'signup'
      });
      if (error) throw error;
      toast({ title: "Account verified!", description: "You are now logged in." });
      setSignupStep(0); // Reset
      setSignupOtp('');
      router.push('/dashboard');
    } catch (err: any) {
      toast({ variant: "destructive", title: "Verification failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setError('');
    setShowEmailConfirmation(false);
    setSignupStep(0);
    setSignupOtp('');
  };

  // ... (handleAuth modified below) ...

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Sign In Logic
        const { error, role: userRole } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setError('Invalid email or password.');
          } else if (error.message.includes('check your email for the confirmation link')) {
            // Handle explicit confirmation needed message
            setSignupStep(1);
            setConfirmationEmail(email);
            setIsLogin(false); // Switch context to signup verification
            toast({ title: "Verification required", description: "Please verify your email." });
          } else if (error.message.includes('Email not confirmed')) {
            setError('Please confirm your email address.');
            // We can now offer OTP entry instead of just showing "Check email"
            setSignupStep(1);
            setConfirmationEmail(email);
            setIsLogin(false); // Switch context
          } else {
            setError(error.message);
          }
        } else {
          toast({ title: "Welcome back!", description: "Successfully signed in." });

          // Check for 2FA
          const { data: { user: currentUser } } = await supabase.auth.getUser();
          if (currentUser?.user_metadata?.is_2fa_enabled) {
            // Clear verification status on fresh login
            sessionStorage.removeItem("2fa_verified");
            setShow2FA(true);
            send2FACode(currentUser.email);
          } else {
            const redirectUrl = searchParams.get('redirect');
            if (userRole === 'admin') {
              router.push(redirectUrl || '/admin');
            } else {
              router.push(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/dashboard');
            }
          }
        }
      } else {
        // Sign Up Logic
        if (!fullName.trim()) throw new Error('Full name is required');
        if (password.length < 6) throw new Error('Password must be at least 6 characters');
        if (password !== confirmPassword) throw new Error('Passwords do not match');

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: getSiteURL(),
            data: { full_name: fullName }
          }
        });

        if (error) throw error;

        if (data.session) {
          toast({ title: "Account created!", description: "Welcome to Merchant Wealth." });
          router.push('/dashboard');
        } else {
          // Standard flow: User created, email sent. Show OTP input now.
          setSignupStep(1);
          setConfirmationEmail(email);
          toast({ title: "Confirmation code sent", description: "Functionally standard, verify using code if template allows, or link." });
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Logic for resending confirmation
  // 2FA Logic
  const send2FACode = async (targetEmail?: string) => {
    const emailToSend = targetEmail || user?.email || email;
    if (!emailToSend) return;

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithOtp({
        email: emailToSend,
        options: { shouldCreateUser: false }
      });
      if (error) throw error;
      toast({ title: "Code sent", description: "verification code sent to your email." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: user?.email || email,
        token: twoFactorOtp,
        type: 'email',
      });
      if (error) throw error;

      sessionStorage.setItem("2fa_verified", "true");
      toast({ title: "Verified", description: "Success" });
      setShow2FA(false);

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user?.id || '').maybeSingle();
      const redirectUrl = searchParams.get('redirect');
      if ((profile as any)?.role === 'admin') {
        router.push(redirectUrl || '/admin');
      } else {
        router.push(redirectUrl && !redirectUrl.startsWith('/admin') ? redirectUrl : '/dashboard');
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const resendConfirmation = async () => {
    if (!confirmationEmail && !email) return;
    setLoading(true);
    const targetEmail = confirmationEmail || email;
    const { error } = await supabase.auth.resend({ type: 'signup', email: targetEmail, options: { emailRedirectTo: getSiteURL() } });
    setLoading(false);
    if (error) toast({ variant: "destructive", title: "Failed", description: error.message });
    else toast({ title: "Sent", description: "Check your email for the code." });
  };

  // Render OTP UI if signupStep === 1
  // Moved to Dialog below

  // Fallback for generic email confirmation (should be unreachable if signupStep handles it, but keeping for safety if login flow triggers it uniquely)
  if (showEmailConfirmation && signupStep === 0) {
    // ... same as before but unlikely to trigger now ...
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 font-sans">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center"><CheckCircle className="h-16 w-16 text-secondary" /></div>
          <h2 className="text-3xl font-bold tracking-tight">Check your email</h2>
          <p className="text-muted-foreground">We sent a confirmation link to <span className="font-medium text-foreground">{confirmationEmail}</span></p>
          <div className="flex flex-col gap-3">
            <Button onClick={resendConfirmation} disabled={loading} variant="outline" className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />} Resend Email
            </Button>
            <Button variant="ghost" onClick={() => { setShowEmailConfirmation(false); resetForm(); }}>Back to Login</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen grid lg:grid-cols-2 font-sans">
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="w-full max-w-sm space-y-8">
          {show2FA ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2 text-center">
                <div className="flex justify-center mb-6">
                  <div className="h-16 w-16 relative flex items-center justify-center bg-primary/10 shadow-sm p-4 rounded-full border border-primary/20">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold tracking-tight">Two-Factor ID</h2>
                <p className="text-muted-foreground">
                  Welcome back, <span className="font-semibold text-foreground">{user?.user_metadata?.full_name || 'User'}</span>.<br />
                  Enter the code sent to your email to continue.
                </p>
              </div>

              <div className="py-2 space-y-6 flex flex-col items-center">
                <InputOTP maxLength={6} value={twoFactorOtp} onChange={(value) => setTwoFactorOtp(value)}>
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
                  <Button onClick={handleVerify2FA} disabled={loading || twoFactorOtp.length < 6} className="w-full" size="lg">
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (
                      <span className="flex items-center">
                        Verify & Access Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                      </span>
                    )}
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => send2FACode()} disabled={loading} className="w-full">
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Resend Code"}
                    </Button>
                    <Button variant="ghost" onClick={async () => {
                      await supabase.auth.signOut();
                      setShow2FA(false);
                      setIsLogin(true);
                      setLoading(false);
                    }} className="w-full text-destructive hover:bg-destructive/10">
                      Log Out
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <div className="flex justify-center mb-6">
                  <div className="h-16 w-16 relative flex items-center justify-center bg-white shadow-sm p-4 rounded-[10px] border border-gray-100">
                    <Image src="/images/logo.png" alt="Merchant Wealth Logo" fill className="object-contain p-2" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold tracking-tight">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
                <p className="text-muted-foreground">
                  {isLogin ? 'Enter your credentials to access your portfolio.' : 'Enter your information to get started.'}
                </p>
              </div>

              <form onSubmit={handleAuth}>
                {/* Full Name Field - Collapsible */}
                <div className={`grid transition-all duration-300 ease-in-out ${!isLogin ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="space-y-2 p-1 mb-4">
                      <Label htmlFor="fullname">Full Name</Label>
                      <Input id="fullname" placeholder="John Doe" value={fullName} onChange={e => setFullName(e.target.value)} required={!isLogin} />
                    </div>
                  </div>
                </div>

                {/* Email Field */}
                <div className="space-y-2 p-1 mb-4">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>

                {/* Password Field */}
                <div className="space-y-2 p-1 mb-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {isLogin && (
                      <button type="button" onClick={() => setForgotPasswordOpen(true)} className="text-xs text-primary hover:underline font-medium">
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

                {/* Confirm Password Field - Collapsible */}
                <div className={`grid transition-all duration-300 ease-in-out ${!isLogin ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="space-y-2 p-1 mb-4">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          required={!isLogin}
                          minLength={6}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive" className="mb-6">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="w-full transition-all duration-300" disabled={loading} size="lg">
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (
                    <span className="flex items-center">
                      {isLogin ? 'Sign In' : 'Create Account'}
                    </span>
                  )}
                  {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>

                <div className="text-center text-sm mt-2">
                  <span className="text-muted-foreground">{isLogin ? "Don't have an account? " : "Already have an account? "}</span>
                  <button type="button" onClick={() => { setIsLogin(!isLogin); resetForm(); }} className="font-semibold text-primary hover:underline transition-colors">
                    {isLogin ? 'Sign up' : 'Sign in'}
                  </button>
                </div>
              </form>
            </>
          )}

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
                  {forgotStep === 0 && "Enter your email to receive a password reset link and verification code."}
                  {forgotStep === 1 && `We sent a reset link and verification code to ${forgotEmail}. You can click the link in your email directly or enter the 6-digit code below.`}
                  {forgotStep === 2 && "Create a secure password for your account."}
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
                      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Reset Link & Code"}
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
                <DialogTitle className="text-xl font-semibold text-center">Verify Account</DialogTitle>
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
        {/* Active Moving Blobs - THEME MATCHED COLORS (Teal, Accent Blue, Primary Light) */}
        <div className="absolute top-0 -left-4 w-96 h-96 bg-secondary rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-accent rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-96 h-96 bg-secondary-light rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-40 right-10 w-80 h-80 bg-primary-light rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>

        {/* Base Gradient Overlay */}
        <div className="absolute inset-0 bg-primary/30"></div>

        {/* Geometric Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

        {/* Overlay Pattern for texture */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=2664&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,94,89,0.2),transparent_70%)]"></div>

        {/* Top Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 relative bg-white rounded-[10px] flex items-center justify-center p-1.5 shadow-sm">
            <Image src="/images/logo.png" alt="Merchant Wealth Logo" fill className="object-contain p-1" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-wide">Merchant Wealth</span>
            <span className="text-[10px] text-white/80">AMFI Regd. Mutual Fund Distributor</span>
          </div>
        </div>

        {/* Glassmorphism Quote Card */}
        <div className="relative z-10 max-w-md">
          <div className="backdrop-blur-md bg-white/5 border border-white/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <blockquote className="space-y-4 relative">
              <p className="text-lg font-medium leading-relaxed text-zinc-100">
                "Financial freedom is available to those who learn about it and work for it. We provide the expertise to guide your journey."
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