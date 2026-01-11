import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, ArrowRight, CheckCircle, Mail, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');

  const { signIn } = useAuth(); // Removed unused 'user' and 'signUp' destructuring if not directly used or use standard Supabase client directly for signup to keep custom strict logic
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const resetForm = () => {
    setError('');
    setShowEmailConfirmation(false);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Sign In Logic
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setError('Invalid email or password.');
          } else if (error.message.includes('Email not confirmed')) {
            setError('Please confirm your email address.');
            setShowEmailConfirmation(true);
            setConfirmationEmail(email);
          } else {
            setError(error.message);
          }
        } else {
          toast({ title: "Welcome back!", description: "Successfully signed in." });
          router.push('/');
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
            emailRedirectTo: `${window.location.origin}/`,
            data: { full_name: fullName }
          }
        });

        if (error) throw error;

        if (data.session) {
          toast({ title: "Account created!", description: "Welcome to Merchant Wealth." });
          router.push('/');
        } else {
          setShowEmailConfirmation(true);
          setConfirmationEmail(email);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Logic for resending confirmation remains similar but simplified for spacing
  const resendConfirmation = async () => {
    // Implementation consistent with previous logic
    if (!confirmationEmail) return;
    setLoading(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email: confirmationEmail, options: { emailRedirectTo: `${window.location.origin}/` } });
    setLoading(false);
    if (error) toast({ variant: "destructive", title: "Failed", description: error.message });
    else toast({ title: "Sent", description: "Check your email." });
  };

  if (showEmailConfirmation) {
    // Simplified confirmation screen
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
                {isLogin && <a href="#" className="text-xs text-primary hover:underline">Forgot password?</a>}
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