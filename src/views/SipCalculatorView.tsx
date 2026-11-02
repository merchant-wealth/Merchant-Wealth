"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  TrendingUp, 
  Wallet, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Clock, 
  PieChart,
  HelpCircle,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

type CalculatorType = "sip" | "lumpsum" | "stepup" | "goal" | "swp";

interface SipCalculatorViewProps {
  isDashboard?: boolean;
}

export default function SipCalculatorView({ isDashboard = false }: SipCalculatorViewProps) {
  const [calcType, setCalcType] = useState<CalculatorType>("sip");

  // SIP inputs
  const [monthlyInvestment, setMonthlyInvestment] = useState<number>(25000);
  const [returnRate, setReturnRate] = useState<number>(12);
  const [timePeriod, setTimePeriod] = useState<number>(10);

  // Step-up input
  const [annualStepUp, setAnnualStepUp] = useState<number>(10);

  // Lumpsum input
  const [lumpsumAmount, setLumpsumAmount] = useState<number>(1000000);

  // Calculations
  const results = useMemo(() => {
    const r = returnRate / 100;

    if (calcType === "lumpsum") {
      // Compounded returns: A = P * (1 + r)^n
      const totalInvested = lumpsumAmount;
      const totalValue = Math.round(lumpsumAmount * Math.pow(1 + r, timePeriod));
      const estReturns = Math.max(0, totalValue - totalInvested);
      return { totalInvested, estReturns, totalValue };
    }

    if (calcType === "stepup") {
      // Annual step-up SIP: increases monthly investment by annualStepUp% each year
      let totalInvested = 0;
      let totalValue = 0;
      let currentMonthly = monthlyInvestment;
      const monthlyRate = r / 12;

      for (let year = 1; year <= timePeriod; year++) {
        for (let month = 1; month <= 12; month++) {
          const monthsRemaining = (timePeriod - year) * 12 + (12 - month + 1);
          totalInvested += currentMonthly;
          totalValue += currentMonthly * Math.pow(1 + monthlyRate, monthsRemaining);
        }
        currentMonthly = Math.round(currentMonthly * (1 + annualStepUp / 100));
      }

      totalValue = Math.round(totalValue);
      const estReturns = Math.max(0, totalValue - totalInvested);
      return { totalInvested, estReturns, totalValue };
    }

    // Default: Standard Monthly SIP
    // Monthly compounding formula: M = P * ((1 + i)^n - 1) / i * (1 + i)
    const i = r / 12;
    const n = timePeriod * 12;
    const totalInvested = monthlyInvestment * n;

    let totalValue = 0;
    if (i > 0) {
      totalValue = Math.round(monthlyInvestment * ((Math.pow(1 + i, n) - 1) / i) * (1 + i));
    } else {
      totalValue = totalInvested;
    }

    const estReturns = Math.max(0, totalValue - totalInvested);
    return { totalInvested, estReturns, totalValue };
  }, [calcType, monthlyInvestment, returnRate, timePeriod, lumpsumAmount, annualStepUp]);

  // Donut chart calculations
  const investedPercent = results.totalValue > 0
    ? Math.round((results.totalInvested / results.totalValue) * 100)
    : 50;
  const returnsPercent = 100 - investedPercent;

  // SVG circular stroke calculation
  // Radius = 54, Circumference = 2 * PI * 54 = 339.29
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const returnsStrokeLength = (returnsPercent / 100) * circumference;
  const investedStrokeLength = circumference - returnsStrokeLength;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getWhatsAppUrl = () => {
    const message = encodeURIComponent(
      `Hi Hasan, I calculated a ${calcType.toUpperCase()} on Merchant Wealth: ` +
      `Invested: ${formatINR(results.totalInvested)}, Est. Returns: ${formatINR(results.estReturns)}, Total: ${formatINR(results.totalValue)} over ${timePeriod} years at ${returnRate}%. ` +
      `I would like to start investing.`
    );
    return `https://wa.me/919769584066?text=${message}`;
  };

  const popularCalculators = [
    { type: "sip", name: "SIP Calculator", desc: "Monthly disciplined investing" },
    { type: "lumpsum", name: "Lumpsum Calculator", desc: "One-time capital compounding" },
    { type: "stepup", name: "Step-Up SIP Calculator", desc: "Annual income increment boost" },
    { type: "swp", name: "SWP Calculator", desc: "Systematic monthly withdrawals" },
    { type: "goal", name: "Goal-Based SIP", desc: "Milestone corpus planning" },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Title & Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground font-poppins">
              SIP Calculator
            </h1>
            <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              Compounding Power
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Simulate your wealth growth through disciplined monthly SIPs or one-time lump sum investments.
          </p>
        </div>

        {/* Tab Switcher (SIP vs Lumpsum) */}
        <div className="inline-flex p-1 rounded-2xl bg-muted/70 border border-border/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCalcType("sip")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-semibold transition-all",
              calcType === "sip"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            SIP
          </button>
          <button
            type="button"
            onClick={() => setCalcType("lumpsum")}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-semibold transition-all",
              calcType === "lumpsum"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Lumpsum
          </button>
          <button
            type="button"
            onClick={() => setCalcType("stepup")}
            className={cn(
              "px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all",
              calcType === "stepup"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Step-Up
          </button>
        </div>
      </div>

      {/* Main Grid: Calculator Card + Sidebar Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Calculator (8 cols) */}
        <Card className="lg:col-span-8 border border-border/80 bg-card rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Sliders & Inputs (7 cols) */}
            <div className="md:col-span-7 space-y-6">
              {/* Field 1: Investment Amount */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {calcType === "lumpsum" ? "Total Investment" : "Monthly investment"}
                  </span>
                  <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold px-3 py-1.5 rounded-xl text-sm">
                    <span>₹</span>
                    <span>
                      {(calcType === "lumpsum" ? lumpsumAmount : monthlyInvestment).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {calcType === "lumpsum" ? (
                  <Slider
                    value={[lumpsumAmount]}
                    min={10000}
                    max={10000000}
                    step={10000}
                    onValueChange={(val) => setLumpsumAmount(val[0])}
                    className="py-1"
                  />
                ) : (
                  <Slider
                    value={[monthlyInvestment]}
                    min={500}
                    max={200000}
                    step={500}
                    onValueChange={(val) => setMonthlyInvestment(val[0])}
                    className="py-1"
                  />
                )}

                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>{calcType === "lumpsum" ? "₹10,000" : "₹500"}</span>
                  <span>{calcType === "lumpsum" ? "₹1 Crore" : "₹2 Lakh/mo"}</span>
                </div>
              </div>

              {/* Field 2: Expected Return Rate */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Expected return rate (p.a)
                  </span>
                  <div className="flex items-center gap-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold px-3 py-1.5 rounded-xl text-sm">
                    <span>{returnRate}</span>
                    <span>%</span>
                  </div>
                </div>

                <Slider
                  value={[returnRate]}
                  min={1}
                  max={30}
                  step={0.5}
                  onValueChange={(val) => setReturnRate(val[0])}
                  className="py-1"
                />

                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>1%</span>
                  <span className="text-emerald-600 font-medium">12% (Historic Equity MF Avg)</span>
                  <span>30%</span>
                </div>
              </div>

              {/* Field 3: Time Period */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Time period
                  </span>
                  <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-bold px-3 py-1.5 rounded-xl text-sm">
                    <span>{timePeriod}</span>
                    <span>Yr</span>
                  </div>
                </div>

                <Slider
                  value={[timePeriod]}
                  min={1}
                  max={40}
                  step={1}
                  onValueChange={(val) => setTimePeriod(val[0])}
                  className="py-1"
                />

                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>1 Year</span>
                  <span>10 Years</span>
                  <span>40 Years</span>
                </div>
              </div>

              {/* Field 4 (If Step-Up SIP) */}
              {calcType === "stepup" && (
                <div className="space-y-3 pt-1 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      Annual Step-up Increment
                    </span>
                    <div className="flex items-center gap-0.5 bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-400 font-bold px-3 py-1.5 rounded-xl text-sm">
                      <span>{annualStepUp}</span>
                      <span>%</span>
                    </div>
                  </div>

                  <Slider
                    value={[annualStepUp]}
                    min={1}
                    max={25}
                    step={1}
                    onValueChange={(val) => setAnnualStepUp(val[0])}
                    className="py-1"
                  />

                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>1%</span>
                    <span>10% (Salary Hike)</span>
                    <span>25%</span>
                  </div>
                </div>
              )}
            </div>

            {/* Donut Chart Visual (5 cols) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center space-y-4">
              {/* Donut Chart Legend */}
              <div className="flex items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-slate-200 dark:bg-slate-700" />
                  <span className="text-muted-foreground">Invested amount</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                  <span className="text-foreground">Est. returns</span>
                </div>
              </div>

              {/* SVG Donut */}
              <div className="relative size-44 sm:size-48 flex items-center justify-center">
                <svg className="size-full transform -rotate-90" viewBox="0 0 128 128">
                  {/* Background Track / Invested Circle */}
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth="18"
                    fill="transparent"
                  />
                  {/* Returns Arc */}
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    className="stroke-emerald-600 dark:stroke-emerald-500 transition-all duration-700 ease-out"
                    strokeWidth="18"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - returnsStrokeLength}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                {/* Center Content */}
                <div className="absolute text-center flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
                    Est. Wealth
                  </span>
                  <span className="text-base sm:text-lg font-black text-foreground">
                    {returnsPercent}%
                  </span>
                  <span className="text-[10px] text-emerald-600 font-medium">Gain Ratio</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Results & Investment Summary Bar */}
          <div className="mt-8 pt-6 border-t border-border/60">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6">
              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/50">
                <span className="text-xs text-muted-foreground block font-medium">Invested amount</span>
                <span className="text-lg sm:text-xl font-bold text-foreground mt-0.5 block">
                  {formatINR(results.totalInvested)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/30 border border-border/50">
                <span className="text-xs text-muted-foreground block font-medium">Est. returns</span>
                <span className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                  {formatINR(results.estReturns)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <span className="text-xs text-emerald-700 dark:text-emerald-300 block font-medium">Total value</span>
                <span className="text-xl sm:text-2xl font-extrabold text-foreground mt-0.5 block">
                  {formatINR(results.totalValue)}
                </span>
              </div>
            </div>

            {/* Action Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                <span>Mutual Fund investments are subject to market risks. Calculated at {returnRate}% p.a.</span>
              </div>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button
                  variant="shimmer"
                  size="lg"
                  className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold text-sm tracking-wide shadow-md"
                >
                  INVEST NOW
                  <ArrowRight className="size-4 ml-2" />
                </Button>
              </a>
            </div>
          </div>
        </Card>

        {/* Right Column: Promotional & Popular Calculators (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: Invest in Mutual Funds */}
          <Card className="border border-border/80 bg-gradient-to-br from-card via-card to-emerald-500/5 rounded-3xl p-6 text-center space-y-4 shadow-xs">
            {/* Coins Illustration */}
            <div className="size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
              <Wallet className="size-8" />
            </div>

            <div>
              <h3 className="text-xl font-bold font-poppins text-foreground">
                Invest in Mutual Funds
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Start building wealth systematically with AMFI-registered guidance.
              </p>
            </div>

            <a
              href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20would%20like%20to%20start%20investing%20in%20mutual%20funds."
              target="_blank"
              rel="noopener noreferrer"
              className="block pt-1"
            >
              <Button
                variant="default"
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm h-11 shadow-sm"
              >
                INVEST NOW
              </Button>
            </a>
          </Card>

          {/* Popular Calculators List */}
          <Card className="border border-border/80 bg-card rounded-3xl p-5 shadow-xs">
            <h4 className="font-bold text-sm text-foreground mb-3 px-1">
              Popular Calculators
            </h4>

            <div className="divide-y divide-border/50">
              {popularCalculators.map((calc) => (
                <button
                  key={calc.type}
                  type="button"
                  onClick={() => {
                    if (calc.type === "sip" || calc.type === "lumpsum" || calc.type === "stepup") {
                      setCalcType(calc.type);
                    } else if (calc.type === "goal") {
                      window.location.href = isDashboard ? "/dashboard/goals" : "/dashboard";
                    } else {
                      setCalcType("sip");
                    }
                  }}
                  className={cn(
                    "w-full text-left py-3 px-2 flex items-center justify-between group hover:bg-muted/40 rounded-xl transition-colors",
                    calcType === calc.type ? "font-semibold text-emerald-600 dark:text-emerald-400" : "text-foreground"
                  )}
                >
                  <div>
                    <span className="text-xs sm:text-sm block">{calc.name}</span>
                    <span className="text-[10px] text-muted-foreground block">{calc.desc}</span>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

