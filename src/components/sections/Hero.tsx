import { Button } from "@/components/ui/button";
import { Shield, TrendingUp, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { motion, AnimatePresence } from "framer-motion";
import { ScreenerWidget } from "@/components/features/screener-widget";
import { useState, useEffect } from "react";

const Hero = ({ onNewsletterClick }: { onNewsletterClick?: () => void }) => {
  const router = useRouter();
  const words = ["Simplified.", "Optimized.", "Future-Ready."];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="home" className="relative overflow-hidden min-h-screen bg-transparent pt-0 mt-0">
      <AuroraBackground className="min-h-screen">
        <motion.div
          initial={{ opacity: 0.0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.3,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="relative flex flex-col gap-4 items-center justify-center px-4 pt-20"
        >
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium w-fit animate-fade-in-up">
            <Shield className="w-4 h-4" />
            <span>SEBI Registered Distributor</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-primary leading-[1.1] text-center animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Wealth Creation <br />
            <div className="h-[1.2em] relative flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={words[index]}
                  initial={{ opacity: 0, filter: "blur(10px)", y: 20 }}
                  animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  exit={{ opacity: 0, filter: "blur(10px)", y: -20 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-blue-500 block absolute"
                >
                  {words[index]}
                </motion.span>
              </AnimatePresence>
              {/* Invisible placeholder to maintain width/height */}
              <span className="invisible">{words[0]}</span>
            </div>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-[800px] text-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Expert mutual fund distribution tailored to your financial goals.
          </p>





          {/* Mutual Fund Screener Widget */}
          {/* Mutual Fund Screener Widget */}
          <ScreenerWidget />


        </motion.div>
      </AuroraBackground>
    </section >
  );
};

export default Hero;