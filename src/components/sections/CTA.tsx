import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CTA() {
    return (
        <section className="py-20 md:py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center border border-emerald-200/70 bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-slate-50 shadow-sm">
                    {/* Subtle decorative circles */}
                    <div className="absolute top-0 right-1/4 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
                    <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

                    <div className="relative z-10 max-w-3xl mx-auto space-y-6">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
                            Let's build your financial <br className="hidden md:block" />
                            future, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">together.</span>
                        </h2>

                        <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                            Experience mutual fund investing that is transparent, educational, and focused entirely on your long-term goals.
                        </p>

                        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Button
                                variant="shimmer"
                                size="lg"
                                asChild
                            >
                                <Link href="/auth?view=signup">
                                    Start Your Journey
                                    <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
