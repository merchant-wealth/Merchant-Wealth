"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Target,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

const RiskAssessmentModal = dynamic(
  () => import("@/components/modals/RiskAssessmentModal"),
  { ssr: false }
);

const Services = () => {
  const [showRiskModal, setShowRiskModal] = useState(false);

  return (
    <section id="services" className="py-20 md:py-28 relative overflow-hidden bg-background">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <Badge
            variant="outline"
            className="mb-4 gap-1.5 px-3 py-1 text-xs font-semibold bg-emerald-50/70 border-emerald-200 text-emerald-800 shadow-xs"
          >
            <Sparkles className="size-3.5 text-emerald-600" />
            Our Focus & Capabilities
          </Badge>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
            Mutual Fund & SIP Distribution
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            From comprehensive scheme analysis to disciplined, milestone-driven SIP frameworks — 
            we provide transparent mutual fund guidance and educational structures tailored for systematic wealth accumulation.
          </p>
        </div>

        {/* 2 Core Feature Cards - Composed with shadcn Primitives */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          
          {/* Card 1: Mutual Fund Reviews */}
          <Card className="flex flex-col justify-between border-border/80 bg-card/80 backdrop-blur-xs hover:border-emerald-500/40 hover:shadow-md transition-all duration-300">
            <div>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="size-11 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 shadow-xs">
                    <Search className="size-5" />
                  </div>
                  <Badge variant="secondary" className="text-xs font-medium">
                    Scheme Intelligence
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-bold text-foreground">
                  Mutual Fund Reviews
                </CardTitle>
                <CardDescription className="text-sm sm:text-base leading-relaxed text-muted-foreground pt-1">
                  We decode mutual funds into clear, actionable insights. No confusing jargon — just transparent comparative metrics, portfolio overlap checks, and historical performance context.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-6">
                {/* Feature Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "Category peer benchmarking",
                    "Expense ratio & TER analysis",
                    "Risk-adjusted alpha & volatility",
                    "Distributor-neutral review",
                  ].map((feature) => (
                    <div key={feature} className="flex items-center gap-2.5 text-sm text-foreground/90">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Micro Visual Card: Scheme Evaluation Snapshot */}
                <div className="rounded-lg border border-border/70 bg-muted/40 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-foreground font-semibold">
                      <BarChart3 className="size-3.5 text-emerald-600" />
                      Comparative Framework Snapshot
                    </span>
                    <Badge variant="outline" className="text-[11px] bg-background">
                      Large & Flexi-Cap
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/40 text-center">
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Rolling Consistency</div>
                      <div className="text-sm font-semibold text-emerald-600">Top Quartile</div>
                    </div>
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Portfolio Overlap</div>
                      <div className="text-sm font-semibold text-foreground">&lt; 18% Target</div>
                    </div>
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Risk Rating</div>
                      <div className="text-sm font-semibold text-foreground">SEBI Compliant</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>

            <div>
              <Separator />
              <CardFooter className="pt-4 flex items-center justify-between">
                <Button variant="inverse" size="sm" asChild>
                  <Link href="/contact" className="gap-1.5">
                    <span>Contact Us</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                  AMFI ARN-347114
                </span>
              </CardFooter>
            </div>
          </Card>

          {/* Card 2: Goal-Based SIP Structuring */}
          <Card className="flex flex-col justify-between border-border/80 bg-card/80 backdrop-blur-xs hover:border-emerald-500/40 hover:shadow-md transition-all duration-300">
            <div>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="size-11 rounded-lg bg-teal-50 border border-teal-200/80 flex items-center justify-center text-teal-700 shadow-xs">
                    <Target className="size-5" />
                  </div>
                  <Badge variant="secondary" className="text-xs font-medium">
                    Financial Planning
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-bold text-foreground">
                  Goal-Based SIP Structuring
                </CardTitle>
                <CardDescription className="text-sm sm:text-base leading-relaxed text-muted-foreground pt-1">
                  We design structured, goal-aligned Systematic Investment Plans (SIPs) engineered for your key milestones — whether planning for retirement, home buying, or child education.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-6">
                {/* Feature Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "Horizon & milestone mapping",
                    "Step-Up annual SIP calculations",
                    "Asset rebalancing frameworks",
                    "Liquid emergency buffers",
                  ].map((feature) => (
                    <div key={feature} className="flex items-center gap-2.5 text-sm text-foreground/90">
                      <CheckCircle2 className="size-4 text-teal-600 shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Micro Visual Card: Milestone Allocation Blueprint */}
                <div className="rounded-lg border border-border/70 bg-muted/40 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-foreground font-semibold">
                      <TrendingUp className="size-3.5 text-teal-600" />
                      Milestone Horizon Blueprint
                    </span>
                    <Badge variant="outline" className="text-[11px] bg-background">
                      Targeted Horizon
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/40 text-center">
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Emergency Buffer</div>
                      <div className="text-sm font-semibold text-teal-600">6 Months Liquid</div>
                    </div>
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Equity Allocation</div>
                      <div className="text-sm font-semibold text-foreground">Goal-Matched</div>
                    </div>
                    <div className="p-2 rounded-md bg-background/80 border border-border/40">
                      <div className="text-[11px] text-muted-foreground">Annual Review</div>
                      <div className="text-sm font-semibold text-foreground">Rebalanced</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </div>

            <div>
              <Separator />
              <CardFooter className="pt-4 flex items-center justify-between">
                <Button
                  variant="shimmer"
                  size="sm"
                  onClick={() => setShowRiskModal(true)}
                  className="gap-1.5"
                >
                  <span>Start Assessment</span>
                  <ArrowRight className="size-4" />
                </Button>
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                  <ShieldCheck className="size-3.5 text-teal-600" />
                  Personalized Roadmap
                </span>
              </CardFooter>
            </div>
          </Card>

        </div>

        {/* Call to Action Banner - Official shadcn Card Composition */}
        <Card className="relative overflow-hidden border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-background shadow-xs">
          <CardContent className="p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Badge variant="outline" className="bg-background text-emerald-800 border-emerald-200 text-xs">
                  Free Assessment
                </Badge>
                <span className="text-xs text-muted-foreground font-medium">Takes 2 minutes</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Ready to Understand Your Investor Profile?
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
                Take our comprehensive risk assessment to uncover your behavioral profile and explore suitable mutual fund asset allocation frameworks.
              </p>
            </div>
            
            <Button
              variant="shimmer"
              size="lg"
              onClick={() => setShowRiskModal(true)}
              className="gap-2 shrink-0 min-w-[200px]"
            >
              <span>Start Risk Assessment</span>
              <ArrowRight className="size-4" />
            </Button>
          </CardContent>
        </Card>

      </div>

      <RiskAssessmentModal isOpen={showRiskModal} onOpenChange={setShowRiskModal} />
    </section>
  );
};

export default Services;
