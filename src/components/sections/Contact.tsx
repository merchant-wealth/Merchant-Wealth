"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Phone, MapPin, MessageCircle, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { submitContactForm } from "@/app/actions/contact";

interface ContactProps {
  onNewsletterClick?: () => void;
}

const Contact = ({ onNewsletterClick }: ContactProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    preferredContact: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);

    try {
      const result = await submitContactForm({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        preferredContact: formData.preferredContact,
      });

      if (!result.success) throw new Error(result.error);

      toast({
        title: "Message Sent Successfully!",
        description: "We'll get back to you within 24 hours.",
      });

      // Reset form
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        preferredContact: "",
      });

    } catch (error: any) {
      console.error('Error sending contact form:', error);
      toast({
        title: "Failed to Send Message",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <section id="contact" className="py-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-muted/20 -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary font-medium text-sm mb-6">
            <MessageCircle className="w-4 h-4 mr-2" />
            Get In Touch
          </div>

          <h2 className="text-4xl md:text-5xl font-poppins font-bold text-primary mb-6">
            Ready to Start <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">Investing?</span>
          </h2>

          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-12">
            Schedule a consultation with our financial experts or reach out with any questions.
            We're here to help you make informed investment decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div className="lg:col-span-1 space-y-6">
            {[
              { icon: Mail, title: "Email Us", content: "hasanmerchant@merchantwealth.in", color: "primary" },
              { icon: Phone, title: "Call Us", content: "+91 97695 84066", color: "secondary" },
              { icon: MapPin, title: "Visit Us", content: "Mumbai, Maharashtra", color: "primary" }
            ].map((item, idx) => (
              <Card key={idx} className="group hover:shadow-lg transition-all duration-300 border-border/50 bg-background/50 backdrop-blur-sm rounded-2xl overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300 bg-${item.color}/10 group-hover:bg-${item.color}/20`}>
                      <item.icon className={`w-6 h-6 text-${item.color}`} />
                    </div>
                    <div>
                      <h4 className="font-poppins font-semibold text-primary mb-1">{item.title}</h4>
                      <p className="text-muted-foreground text-sm font-medium">{item.content}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Newsletter Signup Teaser - Only if handler provided */}
            {onNewsletterClick && (
              <Card
                className="bg-gradient-hero border-0 cursor-pointer hover:scale-105 transition-transform duration-300 rounded-2xl shadow-xl"
                onClick={onNewsletterClick}
              >
                <CardContent className="p-6 text-center">
                  <h4 className="font-poppins font-semibold text-primary-foreground mb-2">
                    Weekly Market Insights
                  </h4>
                  <p className="text-primary-foreground/80 text-sm mb-4">
                    Get expert analysis delivered to your inbox
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="rounded-full bg-background/20 hover:bg-background/30 text-primary-foreground border border-primary-foreground/20 backdrop-blur-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNewsletterClick();
                    }}
                  >
                    Subscribe Now
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="border-dashed border-2 border-primary/20 shadow-none bg-transparent rounded-3xl overflow-hidden">
              <CardHeader className="bg-muted/30 px-8 py-6 border-b border-dashed border-primary/10">
                <CardTitle className="text-2xl font-poppins font-bold text-primary">
                  Send us a Message
                </CardTitle>
                <CardDescription>
                  Fill out the form below and we'll get back to you as soon as possible.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-8 bg-background/50 backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="ml-1">Full Name</Label>
                      <Input
                        id="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        required
                        className="rounded-2xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 h-12 bg-background"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="ml-1">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@example.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        required
                        className="rounded-2xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 h-12 bg-background"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="ml-1">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 12345 67890"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        className="rounded-2xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 h-12 bg-background"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="preferredContact" className="ml-1">Preferred Contact</Label>
                      <Select
                        value={formData.preferredContact}
                        onValueChange={(value) => handleInputChange("preferredContact", value)}
                      >
                        <SelectTrigger className="rounded-2xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 h-12 bg-background">
                          <SelectValue placeholder="Select preference" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="phone">Phone Call</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="telegram">Telegram</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="ml-1">Subject</Label>
                    <Input
                      id="subject"
                      type="text"
                      placeholder="What can we help you with?"
                      value={formData.subject}
                      onChange={(e) => handleInputChange("subject", e.target.value)}
                      required
                      className="rounded-2xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 h-12 bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="ml-1">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more about your investment goals or questions..."
                      value={formData.message}
                      onChange={(e) => handleInputChange("message", e.target.value)}
                      required
                      rows={5}
                      className="rounded-3xl border-muted-foreground/20 focus:border-primary/50 focus:ring-primary/20 bg-background resize-none py-4 px-4"
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isLoading}
                    variant="expandIcon"
                    Icon={ArrowRight}
                    iconPlacement="right"
                    className="w-full rounded-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;