"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Cookie, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link"; // Import Link

export function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        // Check if user has already made a choice
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            // Show banner after a small delay for better UX
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        setIsClosing(true);
        localStorage.setItem("cookie-consent", "accepted");
        setTimeout(() => setIsVisible(false), 300); // Wait for animation
    };

    const handleReject = () => {
        setIsClosing(true);
        localStorage.setItem("cookie-consent", "rejected");
        setTimeout(() => setIsVisible(false), 300); // Wait for animation
    };

    if (!isVisible && !isClosing) return null;

    return (
        <div
            className={cn(
                "fixed bottom-4 right-4 z-[9999] max-w-sm transition-all duration-500 ease-in-out transform",
                isVisible && !isClosing ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            )}
        >
            <Card className="border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl p-6">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-primary/10 rounded-full shrink-0">
                        <Cookie className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <h3 className="font-semibold text-foreground leading-none">
                                Cookie Preferences
                            </h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                We use cookies to enhance your browsing experience and analyze site traffic.
                                <br />
                                <Link href="/privacy" className="text-primary hover:underline mt-1 inline-block">
                                    Read our Privacy Policy
                                </Link>
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleReject}
                                className="w-full"
                            >
                                Reject
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleAccept}
                                className="w-full bg-primary hover:bg-primary/90"
                            >
                                Accept
                            </Button>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 -mt-2 -mr-2 text-muted-foreground hover:text-foreground"
                        onClick={handleReject}
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            </Card>
        </div>
    );
}
