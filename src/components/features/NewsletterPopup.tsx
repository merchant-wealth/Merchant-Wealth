"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Mail, Lock, ArrowRight, Loader2, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

interface NewsletterPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewsletterPopup = ({ isOpen, onClose }: NewsletterPopupProps) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    preference: "email",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync logged in user data when modal opens
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.user_metadata?.full_name || "",
        email: user.email || prev.email,
        phone: prev.phone || user.user_metadata?.phone || "",
      }));
    }
  }, [user, isOpen]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { subscribeToNewsletter } = await import("@/app/actions/newsletter");
      const result = await subscribeToNewsletter(formData);

      if (!result.success) {
        throw new Error(result.error || "Subscription failed");
      }

      toast({
        title: "Successfully Subscribed! ✓",
        description: "Every Sunday we share market insights and mutual fund education.",
      });

      onClose();
    } catch (error: any) {
      toast({
        title: "Subscription Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-6">
        
        {/* CASE 1: USER IS NOT LOGGED IN -> PROMPT TO SIGN IN */}
        {!user ? (
          <div className="flex flex-col gap-5">
            <DialogHeader className="text-center sm:text-center">
              <div className="size-12 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center mx-auto mb-2 shadow-xs">
                <Mail className="size-6" />
              </div>
              <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">
                Merchant Wealth Letter
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground pt-1 leading-relaxed">
                Join our exclusive Sunday digest covering mutual fund frameworks, category reviews, and disciplined wealth insights.
              </DialogDescription>
            </DialogHeader>

            {/* Explanatory Callout Card */}
            <div className="rounded-xl border border-border/80 bg-muted/40 p-4 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                <Lock className="size-4 text-emerald-600 shrink-0" />
                <span>Sign in Required to Subscribe</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                To receive our weekly research notes and maintain secure communication preferences under DPDP regulations, you must be signed in to your Merchant Wealth account.
              </p>
              
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/40 text-center">
                <div className="text-[11px] text-muted-foreground flex items-center justify-center gap-1">
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  Every Sunday
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center justify-center gap-1">
                  <ShieldCheck className="size-3 text-emerald-600" />
                  AMFI Verified
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center justify-center gap-1">
                  <Sparkles className="size-3 text-emerald-600" />
                  Zero Spam
                </div>
              </div>
            </div>

            {/* Actions */}
            <DialogFooter className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                variant="shimmer"
                asChild
                className="w-full sm:flex-1 gap-1.5"
              >
                <Link href="/auth" onClick={onClose}>
                  <span>Sign In to Subscribe</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </DialogFooter>

            <p className="text-xs text-center text-muted-foreground">
              Don't have an account?{" "}
              <Link
                href="/auth?view=signup"
                onClick={onClose}
                className="text-emerald-700 font-semibold hover:underline"
              >
                Sign up free in 30 seconds
              </Link>
            </p>
          </div>
        ) : (
          /* CASE 2: USER IS LOGGED IN -> ACTIVE SUBSCRIPTION FORM */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-800 border-emerald-200">
                  Logged In as {user.email?.split("@")[0]}
                </Badge>
              </div>
              <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
                <Mail className="size-5 text-emerald-600" />
                Merchant Wealth Letter
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                Weekly market insights and mutual fund education delivered directly to your inbox.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nl-name" className="text-xs font-semibold">Full Name *</Label>
                <Input
                  id="nl-name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nl-email" className="text-xs font-semibold">Email Address *</Label>
                <Input
                  id="nl-email"
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nl-phone" className="text-xs font-semibold">Phone Number *</Label>
                <Input
                  id="nl-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <Label className="text-xs font-semibold">Delivery Channel</Label>
                <RadioGroup
                  value={formData.preference}
                  onValueChange={(val) => handleInputChange("preference", val)}
                  className="grid grid-cols-3 gap-2"
                >
                  <label
                    htmlFor="pref-email"
                    className={`flex items-center justify-center p-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      formData.preference === "email"
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-900"
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <RadioGroupItem value="email" id="pref-email" className="sr-only" />
                    <span>Email Only</span>
                  </label>

                  <label
                    htmlFor="pref-whatsapp"
                    className={`flex items-center justify-center p-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      formData.preference === "whatsapp"
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-900"
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <RadioGroupItem value="whatsapp" id="pref-whatsapp" className="sr-only" />
                    <span>WhatsApp</span>
                  </label>

                  <label
                    htmlFor="pref-both"
                    className={`flex items-center justify-center p-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      formData.preference === "both"
                        ? "bg-emerald-50/80 border-emerald-500 text-emerald-900"
                        : "bg-muted/30 border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <RadioGroupItem value="both" id="pref-both" className="sr-only" />
                    <span>Both</span>
                  </label>
                </RadioGroup>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground text-center leading-normal pt-1">
              Your details are protected under DPDP guidelines. Delivered every Sunday morning. No spam, ever.
            </p>

            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                variant="shimmer"
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:flex-1 gap-1.5"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Subscribing...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm Subscription</span>
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}

      </DialogContent>
    </Dialog>
  );
};

export default NewsletterPopup;
