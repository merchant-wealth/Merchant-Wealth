"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  Phone, 
  MapPin, 
  MessageSquare, 
  Loader2, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  ExternalLink,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { submitContactForm } from "@/app/actions/contact";

interface ContactProps {
  onNewsletterClick?: () => void;
}

const QUICK_TOPICS = [
  "Goal-Based SIP Planning",
  "Portfolio Review & Overlap",
  "Tax Saving (ELSS)",
  "Retirement & FIRE Corpus",
  "General Mutual Fund Query",
];

export default function Contact({ onNewsletterClick }: ContactProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    preferredContact: "email",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill out your name, email, phone number, subject, and message.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await submitContactForm({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        preferredContact: formData.preferredContact,
      });

      if (!result.success) throw new Error(result.error);

      setIsSubmitted(true);
      toast({
        title: "Message Sent Successfully!",
        description: "Hasan Merchant will get back to you within 24 hours.",
      });

      // Reset form fields
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        preferredContact: "email",
      });
    } catch (error: any) {
      console.error("Error sending contact form:", error);
      toast({
        title: "Failed to Send Message",
        description: error?.message || "Please try again or reach out directly on WhatsApp.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTopicSelect = (topic: string) => {
    setFormData((prev) => ({
      ...prev,
      subject: topic,
      message: prev.message ? prev.message : `Hi Hasan, I'd like to discuss ${topic.toLowerCase()} for my investments.`,
    }));
  };

  return (
    <section id="contact" className="py-16 md:py-24 relative overflow-hidden bg-background">
      {/* Background Accent Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-emerald-500/10 via-teal-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge
            variant="outline"
            className="mb-4 py-1.5 px-4 rounded-full border-emerald-500/20 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-medium text-xs tracking-wide shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" />
            Direct Communication & Guidance
          </Badge>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground mb-5 font-poppins">
            Start a Conversation on{" "}
            <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent">
              Your Wealth
            </span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Have questions about disciplined SIPs, scheme selection, or portfolio allocation? Speak directly with{" "}
            <span className="font-semibold text-foreground">Hasan Merchant</span>, AMFI-Registered Mutual Fund Distributor. No sales pressure, just transparent guidance.
          </p>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Direct Contact & Regulatory Info (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Contact Cards */}
            <div className="space-y-4">
              {/* Email Card */}
              <a
                href="mailto:hasanmerchant@merchantwealth.in"
                className="block group"
              >
                <Card className="border border-border/60 hover:border-emerald-500/40 bg-card hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 transition-all duration-300 rounded-2xl shadow-xs">
                  <CardContent className="p-5 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-foreground">Email Directly</h4>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-sm text-muted-foreground truncate font-mono mt-0.5">hasanmerchant@merchantwealth.in</p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              {/* Phone Card */}
              <a
                href="tel:+919769584066"
                className="block group"
              >
                <Card className="border border-border/60 hover:border-teal-500/40 bg-card hover:bg-teal-50/20 dark:hover:bg-teal-950/20 transition-all duration-300 rounded-2xl shadow-xs">
                  <CardContent className="p-5 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0 group-hover:scale-105 transition-transform">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-foreground">Call Directly</h4>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-sm text-muted-foreground font-mono mt-0.5">+91 97695 84066</p>
                    </div>
                  </CardContent>
                </Card>
              </a>

              {/* Location Card */}
              <Card className="border border-border/60 bg-card rounded-2xl shadow-xs">
                <CardContent className="p-5 flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-foreground">Office Location</h4>
                    <p className="text-sm text-muted-foreground mt-0.5">Mumbai, Maharashtra, India</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Direct WhatsApp Callout */}
            <a
              href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20would%20like%20to%20know%20more%20about%20mutual%20fund%20investments%20with%20Merchant%20Wealth."
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all duration-300 shadow-md shadow-emerald-600/20 group cursor-pointer"
            >
              <MessageSquare className="w-5 h-5 fill-white text-emerald-600 group-hover:scale-110 transition-transform" />
              <span>Chat Directly on WhatsApp</span>
              <ArrowRight className="w-4 h-4 ml-auto group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Regulatory & Response Commitments Card */}
            <Card className="border border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-950/20 rounded-2xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">AMFI-Registered MFD</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      ARN-347114 · Hasan Merchant. Authorized distributor across SEBI-regulated Mutual Fund houses.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Working Hours & SLA</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Mon – Sat: 10:00 AM – 6:30 PM IST · Average inquiry response under 4 hours.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Newsletter Teaser if provided */}
            {onNewsletterClick && (
              <Card
                className="border border-border/60 hover:border-emerald-500/40 bg-gradient-to-br from-card to-muted/50 cursor-pointer rounded-2xl shadow-xs transition-all p-5"
                onClick={onNewsletterClick}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <h4 className="text-sm font-semibold text-foreground">Merchant Wealth Letter</h4>
                    </div>
                    <p className="text-xs text-muted-foreground">Monthly institutional data & market breakdowns.</p>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl shrink-0">
                    Subscribe
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column: Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <Card className="border border-border/80 bg-card rounded-3xl shadow-xl shadow-emerald-950/5 overflow-hidden">
              <CardHeader className="p-6 sm:p-8 border-b border-border/40 bg-muted/20">
                <CardTitle className="text-2xl font-bold font-poppins text-foreground flex items-center justify-between">
                  <span>Send a Message</span>
                  <Badge variant="secondary" className="font-normal text-xs bg-muted text-muted-foreground">
                    Direct to Hasan
                  </Badge>
                </CardTitle>
                <CardDescription className="text-muted-foreground text-sm mt-1">
                  Fill in your details below and we will prepare personalized answers tailored to your financial goals.
                </CardDescription>

                {/* Quick Topic Chips */}
                <div className="pt-4">
                  <p className="text-xs font-medium text-foreground/80 mb-2">Select a topic to pre-fill (optional):</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_TOPICS.map((topic) => {
                      const isSelected = formData.subject === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => handleTopicSelect(topic)}
                          className={`text-xs px-3 py-1.5 rounded-full border transition-all text-left ${
                            isSelected
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-background border-border/70 text-muted-foreground hover:text-foreground hover:border-emerald-500/40"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-8">
                {isSubmitted ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Thank You! Message Sent</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                      Your inquiry has been received. Hasan Merchant will review your information and reply via your preferred contact channel shortly.
                    </p>
                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setIsSubmitted(false)}
                        className="rounded-xl text-sm"
                      >
                        Send Another Inquiry
                      </Button>
                      <a
                        href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20just%20submitted%20the%20contact%20form%20on%20Merchant%20Wealth."
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="default" className="rounded-xl text-sm bg-emerald-600 hover:bg-emerald-500 text-white">
                          Notify via WhatsApp
                        </Button>
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-medium text-foreground">
                          Full Name <span className="text-emerald-600">*</span>
                        </Label>
                        <Input
                          id="name"
                          type="text"
                          placeholder="e.g. Rahul Sharma"
                          value={formData.name}
                          onChange={(e) => handleInputChange("name", e.target.value)}
                          required
                          className="rounded-xl h-11 border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-foreground">
                          Email Address <span className="text-emerald-600">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="rahul@example.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          required
                          className="rounded-xl h-11 border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-medium text-foreground">
                          Phone Number <span className="text-emerald-600">*</span>
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={(e) => handleInputChange("phone", e.target.value)}
                          required
                          className="rounded-xl h-11 border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="preferredContact" className="text-sm font-medium text-foreground">
                          Preferred Reply Channel
                        </Label>
                        <Select
                          value={formData.preferredContact}
                          onValueChange={(value) => handleInputChange("preferredContact", value)}
                        >
                          <SelectTrigger className="rounded-xl h-11 border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background">
                            <SelectValue placeholder="Select channel" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="whatsapp">WhatsApp</SelectItem>
                            <SelectItem value="phone">Phone Call</SelectItem>
                            <SelectItem value="telegram">Telegram</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject" className="text-sm font-medium text-foreground">
                        Subject <span className="text-emerald-600">*</span>
                      </Label>
                      <Input
                        id="subject"
                        type="text"
                        placeholder="e.g. Planning a ₹25,000 monthly SIP allocation"
                        value={formData.subject}
                        onChange={(e) => handleInputChange("subject", e.target.value)}
                        required
                        className="rounded-xl h-11 border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message" className="text-sm font-medium text-foreground">
                        Your Message <span className="text-emerald-600">*</span>
                      </Label>
                      <Textarea
                        id="message"
                        placeholder="Tell us about your current investment horizon, risk preference, or specific questions..."
                        value={formData.message}
                        onChange={(e) => handleInputChange("message", e.target.value)}
                        required
                        rows={4}
                        className="rounded-2xl border-border/80 focus:border-emerald-500 focus:ring-emerald-500/20 bg-background resize-none py-3 px-3.5"
                      />
                    </div>

                    <Button
                      variant="shimmer"
                      type="submit"
                      size="lg"
                      disabled={isLoading}
                      className="w-full h-12 rounded-xl text-base font-semibold shadow-md"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                          Sending Your Message...
                        </>
                      ) : (
                        <>
                          Send Message to Hasan
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>

                    <div className="pt-2 text-center">
                      <p className="text-[11px] text-muted-foreground leading-normal">
                        🔒 <span className="font-semibold text-foreground/80">DPDP Compliance</span>: Your contact details are stored securely and never shared with third parties. Used strictly for responding to your inquiry.
                      </p>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
