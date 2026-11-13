import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Loader2, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Button as UIButton } from '@/components/ui/button';

export default function EmailVerificationModal() {
  const { user, refreshProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleVerify = async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: user.email, otp: otp.trim(), type: 'signup' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');

      toast({ title: "Email verified!", description: "You now have full access." });
      setOpen(false);
      await refreshProfile();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Verification failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, type: 'signup' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to resend code');
      toast({ title: "Code sent", description: "Please check your inbox." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed", description: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center flex flex-col items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
              <Mail className="h-6 w-6 text-emerald-600" />
            </div>
            Confirm Your Email
          </DialogTitle>
          <DialogDescription className="text-center">
            Your email address <strong>{user?.email}</strong> is not verified.<br />
            Enter the 6-digit code sent to your inbox to unlock all features.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6 flex flex-col items-center">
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

          <div className="flex flex-col gap-3 w-full">
            <UIButton onClick={handleVerify} disabled={loading || otp.length < 6} className="w-full">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify Email"}
            </UIButton>
            <UIButton variant="ghost" onClick={handleResend} disabled={loading} className="w-full text-sm">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Resend Code"}
            </UIButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
