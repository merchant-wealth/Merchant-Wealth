import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CTA() {
    return (
        <section className="py-20 md:py-28 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2.5rem] px-6 py-20 md:px-20 md:py-24 text-center border border-border/50 bg-primary">
                    {/* Animated Gradient Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-primary animate-gradient-xy -z-20 opacity-100" />

                    {/* Mesh/Texture Overlay */}
                    <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-20 -z-10 mix-blend-overlay" />

                    {/* Glow effects - darker for better contrast */}
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -z-10 animate-pulse" />
                    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl -z-10 animate-pulse delay-1000" />

                    <div className="relative z-10 max-w-4xl mx-auto space-y-8">
                        <h2 className="text-4xl md:text-5xl font-poppins font-bold text-white tracking-tight leading-tight">
                            Let's build your financial <br className="hidden md:block" />
                            future, <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-light to-white">together.</span>
                        </h2>

                        <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-medium leading-relaxed">
                            Experience wealth management that feels personal, transparent, and focused entirely on you.
                        </p>

                        <div className="pt-4">
                            <Button
                                size="lg"
                                variant="expandIcon"
                                Icon={ArrowRight}
                                iconPlacement="right"
                                className="rounded-full h-16 px-10 text-lg font-semibold bg-white text-primary hover:bg-white/90 transition-all duration-300 shadow-xl shadow-black/5 border-0 hover:text-primary"
                                asChild
                            >
                                <Link href="/auth?view=signup">
                                    Start Your Journey
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
