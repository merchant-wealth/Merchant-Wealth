"use client";

import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuroraBackground } from "@/components/ui/aurora-background";
import Link from "next/link";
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
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden min-h-screen bg-transparent pt-0 mt-0 will-change-transform">
      <AuroraBackground className="min-h-screen">
        <motion.div
          initial={{ opacity: 0.0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.3,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="relative flex flex-col gap-6 items-center justify-center px-4 pt-20 text-center z-10"
        >
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium w-fit animate-fade-in-up backdrop-blur-sm">
            <Shield className="w-4 h-4" />
            <span>SEBI Registered Distributor</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-8xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] drop-shadow-sm">
            Simplifying <br />
            <span className="text-transparent bg-clip-text bg-300% animate-gradient bg-gradient-to-r from-secondary via-primary to-secondary dark:from-secondary dark:via-primary-light dark:to-secondary">
              Mutual Funds
            </span>
          </h1>

          {/* Dynamic Text */}
          <div className="text-2xl md:text-4xl font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 h-[1.2em]">
            <span className="flex-shrink-0">Empowering</span>
            <div className="relative w-[140px] md:w-[220px] text-left h-full">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={words[index]}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                  transition={{
                    type: "spring",
                    stiffness: 120,
                    damping: 20,
                    mass: 1,
                  }}
                  className="block text-primary dark:text-secondary whitespace-nowrap absolute top-0 left-0"
                >
                  {words[index]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-[800px] leading-relaxed mx-auto">
            Navigate the complex world of investments with confidence. Our expert guidance, transparent portfolio tracking, and personalized strategies help you build wealth systematically.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
            <Button
              size="lg"
              className="relative rounded-full h-14 px-8 text-lg font-semibold bg-gradient-to-r from-primary to-primary-light text-white border-0 overflow-hidden group"
              onClick={() => setShowRiskModal(true)}
            >
              <span className="relative z-10">Take My Risk Profile</span>
              <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent z-0" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full h-14 px-8 text-lg font-medium border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50 backdrop-blur-sm"
              onClick={() => setShowNewsletter(true)}
            >
              Merchant Wealth Letter
            </Button>
          </div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 1.0, duration: 1 }}
            className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-8 tracking-wide uppercase px-4 py-2 rounded-lg bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/30"
          >
            Transparent. Educational. No promises, just honest guidance.
          </motion.p>

        </motion.div>
      </AuroraBackground>

      <RiskAssessmentModal isOpen={showRiskModal} onOpenChange={setShowRiskModal} />
      <NewsletterPopup isOpen={showNewsletter} onClose={() => setShowNewsletter(false)} />
    </section >
  );
};

export default Hero;