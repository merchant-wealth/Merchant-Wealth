import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Loader2, Mail, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { getSiteURL } from '@/lib/auth-url';

export default function EmailVerificationModal() {
    const { user, refreshUser } = useAuth(); // Assuming refreshUser exists, if not we rely on session updates
    const [open, setOpen] = useState(false);
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    // Check if user is unconfirmed
    useEffect(() => {
        // Supabase user object has 'confirmed_at' or 'email_confirmed_at'
        // If it's null, they are unconfirmed.
        if (user && !user.email_confirmed_at) {
            setOpen(true);
        } else {
            setOpen(false);
        }
    }, [user]);


    const handleVerify = async () => {
        if (!user?.email) return;
        setLoading(true);
        try {
            const { error } = await supabase.auth.verifyOtp({
                email: user.email,
                token: otp,
                type: 'signup' // or 'email' depending on context, usually 'signup' for initial confirmation
            });
            if (error) throw error;

            toast({ title: "Email verified!", description: "You now have full access." });
            setOpen(false);
            // Optional: Refresh page or user context
            window.location.reload();
        } catch (err: any) {
            toast({ variant: "destructive", title: "Verification failed", description: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!user?.email) return;
        setLoading(true);
        const { error } = await supabase.auth.resend({ type: 'signup', email: user.email, options: { emailRedirectTo: `${getSiteURL()}dashboard` } });
        setLoading(false);
        if (error) toast({ variant: "destructive", title: "Failed", description: error.message });
        else toast({ title: "Code sent", description: "Check your email." });
    };

    if (!open) return null;

    return (
        <Dialog open={open} onOpenChange={() => { /* Prevent closing by clicking outside */ }}>
            <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold text-center flex flex-col items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                            <Mail className="h-6 w-6 text-yellow-600" />
                        </div>
                        Confirm your email
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        Your email address <strong>{user?.email}</strong> is not verified. <br />
                        Please enter the 6-digit code sent to your inbox to unlock your dashboard.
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
                        <Button onClick={handleVerify} disabled={loading || otp.length < 6} className="w-full">
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify Email"}
                        </Button>
                        <Button variant="ghost" onClick={handleResend} disabled={loading} className="w-full text-sm">
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Resend Code"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
