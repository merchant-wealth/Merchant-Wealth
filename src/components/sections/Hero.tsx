"use client";

import { Button } from "@/components/ui/button";
import { Shield, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const RiskAssessmentModal = dynamic(() => import("@/components/modals/RiskAssessmentModal"), { ssr: false });
const NewsletterPopup = dynamic(() => import("@/components/features/NewsletterPopup"), { ssr: false });

const Hero = ({ onNewsletterClick }: { onNewsletterClick?: () => void }) => {
  const router = useRouter();
  const words = ["Investors.", "Wealth.", "Growth.", "Future."];
  const [index, setIndex] = useState(0);
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [showNewsletter, setShowNewsletter] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50/80 via-white to-slate-50/40 pt-28 pb-16 md:pt-36 md:pb-24">
      {/* Ambient soft background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-teal-500/5 rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-6">
        
        {/* Trust Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold shadow-xs">
          <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>AMFI-Registered Mutual Fund Distributor</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-slate-900 leading-[1.08]">
          Simplifying <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600">
            Mutual Funds
          </span>
        </h1>

        {/* Dynamic Rotating Text - Centered Rolling Ticker */}
        <motion.div layout className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-700 flex items-center justify-center">
          <span>Empowering</span>
          <span className="relative inline-flex h-[1.35em] items-center overflow-hidden ml-2 sm:ml-2.5">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={words[index]}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="text-emerald-600 font-bold whitespace-nowrap block"
              >
                {words[index]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.div>

        {/* Subheadline */}
        <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl leading-relaxed mx-auto">
          Navigate the complex world of investments with confidence. Our transparent portfolio tracking, structured allocation frameworks, and educational guidance help you build wealth systematically.
        </p>

        {/* CTA Buttons - Brand Palette with Shimmer & Inverse Hover */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2">
          <Button
            variant="shimmer"
            size="lg"
            className="min-w-[200px]"
            onClick={() => setShowRiskModal(true)}
          >
            Take My Risk Profile
            <ArrowRight className="size-4" />
          </Button>
          <Button
            variant="inverse"
            size="lg"
            className="min-w-[200px]"
            onClick={() => setShowNewsletter(true)}
          >
            Merchant Wealth Letter
          </Button>
        </div>

        {/* Tagline */}
        <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase px-4 py-2 rounded-full bg-slate-100 border border-slate-200 mt-3">
          Transparent. Educational. No promises, just honest guidance.
        </p>

      </div>

      <RiskAssessmentModal isOpen={showRiskModal} onOpenChange={setShowRiskModal} />
      <NewsletterPopup isOpen={showNewsletter} onClose={() => setShowNewsletter(false)} />
    </section>
  );
};

export default Hero;
