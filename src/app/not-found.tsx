"use client";

import { SiteHeader } from "@/components/site-header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <SiteHeader />

            <main className="flex-1 flex items-center justify-center relative overflow-hidden py-20">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-background -z-30" />
                <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-10 -z-20" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse" />
                <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl -z-10 animate-pulse delay-700" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="mb-8 relative inline-block">
                        <h1 className="text-[150px] md:text-[200px] font-bold leading-none bg-clip-text text-transparent bg-gradient-to-r from-primary via-secondary to-primary animate-gradient-xy select-none">
                            404
                        </h1>
                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-full h-8 bg-black/5 blur-xl rounded-[100%]" />
                    </div>

                    <h2 className="text-3xl md:text-4xl font-poppins font-bold text-primary mb-4">
                        Page Not Found
                    </h2>

                    <p className="text-lg text-muted-foreground max-w-lg mx-auto mb-10">
                        The page you're looking for doesn't exist or has been moved.
                        Let's get you back to growing your wealth.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button
                            size="lg"
                            variant="expandIcon"
                            Icon={ArrowRight}
                            iconPlacement="right"
                            className="rounded-full h-12 px-8 transition-all"
                            onClick={() => router.push('/')}
                        >
                            Return Home
                        </Button>

                        <Button
                            size="lg"
                            variant="expandIcon"
                            Icon={ArrowLeft}
                            iconPlacement="left"
                            className="rounded-full h-12 px-8 border border-primary/20 bg-transparent text-primary hover:bg-primary/5 transition-all shadow-none"
                            onClick={() => router.back()}
                        >
                            Go Back
                        </Button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
