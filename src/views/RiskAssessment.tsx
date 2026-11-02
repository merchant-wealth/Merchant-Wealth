"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2, 
  Play, 
  RefreshCw, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  Loader2,
  Calendar
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface FormData {
  name: string;
  email: string;
  phone: string;
  ageGroup: string;
  financialGoal: string;
  investmentHorizon: string;
  marketLossReaction: string;
  expectedReturns: string;
  incomeStability: string;
  investmentPortion: string;
  emergencyFund: string;
  investmentExperience: string;
  preferredProducts: string[];
}

interface RiskAssessmentProps {
  onComplete?: () => void;
  closeModal?: () => void;
}

export default function RiskAssessment({ onComplete, closeModal }: RiskAssessmentProps) {
  const { user, loading } = useAuth();
  const [step, setStep] = useState<"start" | "questionnaire" | "contact" | "results">("start");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    ageGroup: "",
    financialGoal: "",
    investmentHorizon: "",
    marketLossReaction: "",
    expectedReturns: "",
    incomeStability: "",
    investmentPortion: "",
    emergencyFund: "",
    investmentExperience: "",
    preferredProducts: [],
  });
  const [riskResult, setRiskResult] = useState<{ category: string; score: number; explanation: string; profile: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingAssessment, setExistingAssessment] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  // Load existing assessment for authenticated users
  useEffect(() => {
    if (user) {
      loadExistingAssessment();
    }
  }, [user]);

  const loadExistingAssessment = async () => {
    try {
      const { data, error } = await supabase
        .from("risk_assessments")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.code !== "PGRST116") throw error;

      if (data) {
        setExistingAssessment(data);
        setFormData({
          name: data.name || user?.user_metadata?.full_name || "",
          email: data.email || user?.email || "",
          phone: data.phone || "",
          ageGroup: data.age_group || "",
          financialGoal: data.financial_goal || "",
          investmentHorizon: data.investment_horizon || "",
          marketLossReaction: data.market_loss_reaction || "",
          expectedReturns: data.expected_returns || "",
          incomeStability: data.income_stability || "",
          investmentPortion: data.investment_portion || "",
          emergencyFund: data.emergency_fund ? "yes" : "no",
          investmentExperience: data.investment_experience || "",
          preferredProducts: data.preferred_products || [],
        });
      } else if (user) {
        setFormData((prev) => ({
          ...prev,
          name: user.user_metadata?.full_name || "",
          email: user.email || "",
        }));
      }
    } catch (error) {
      console.error("Error loading existing assessment:", error);
    }
  };

  const playDingSound = () => {
    try {
      const audio = new Audio("data:audio/wav;base64,UklGRiIBAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQbewwAAvN7fXnDr6GhqaGr+aWhqam+bnp6ho6Kho5+fpqOkoKSjoaehpKKmnqOeowTAADwBbAoAEQABAAE=");
      audio.play().catch(() => {});
    } catch (_) {}
  };

  const questions = [
    // Section A - Personal & Goals
    {
      id: "ageGroup",
      section: "Personal & Goals",
      question: "What is your age group?",
      type: "select",
      options: [
        { value: "under-25", label: "Under 25", score: 4 },
        { value: "25-35", label: "25-35", score: 3 },
        { value: "36-45", label: "36-45", score: 2 },
        { value: "46-55", label: "46-55", score: 1 },
        { value: "over-55", label: "Over 55", score: 0 },
      ],
    },
    {
      id: "financialGoal",
      section: "Personal & Goals",
      question: "What is your primary financial goal?",
      type: "radio",
      options: [
        { value: "wealth-creation", label: "Long-term wealth creation", score: 4 },
        { value: "retirement", label: "Retirement planning", score: 3 },
        { value: "children-education", label: "Children's education", score: 3 },
        { value: "regular-income", label: "Regular income generation", score: 1 },
        { value: "capital-preservation", label: "Capital preservation", score: 0 },
      ],
    },
    {
      id: "investmentHorizon",
      section: "Personal & Goals",
      question: "What is your investment time horizon?",
      type: "select",
      options: [
        { value: "over-10-years", label: "Over 10 years", score: 4 },
        { value: "5-10-years", label: "5-10 years", score: 3 },
        { value: "3-5-years", label: "3-5 years", score: 2 },
        { value: "1-3-years", label: "1-3 years", score: 1 },
        { value: "under-1-year", label: "Under 1 year", score: 0 },
      ],
    },
    {
      id: "majorExpenses",
      section: "Personal & Goals",
      question: "Do you have any major expenses planned in the next 3-5 years?",
      type: "radio",
      options: [
        { value: "no", label: "No major expenses planned", score: 3 },
        { value: "minor", label: "Minor expenses (manageable from other sources)", score: 2 },
        { value: "moderate", label: "Moderate expenses (may need some investments)", score: 1 },
        { value: "major", label: "Major expenses (house, wedding, etc.)", score: 0 },
      ],
    },

    // Section B - Risk Tolerance
    {
      id: "marketLossReaction",
      section: "Risk Tolerance",
      question: "How would you react to a 15-20% market correction in your portfolio?",
      type: "radio",
      options: [
        { value: "invest-more", label: "Invest more to take advantage of lower prices", score: 4 },
        { value: "hold-firm", label: "Hold firm and wait for recovery", score: 3 },
        { value: "slightly-concerned", label: "Feel concerned but continue investing", score: 2 },
        { value: "very-concerned", label: "Feel very concerned and reduce investments", score: 1 },
        { value: "panic-sell", label: "Panic and sell to prevent further losses", score: 0 },
      ],
    },
    {
      id: "lossVsGain",
      section: "Risk Tolerance",
      question: "What's more important to you?",
      type: "radio",
      options: [
        { value: "higher-returns", label: "Achieving higher returns, even with risk of losses", score: 4 },
        { value: "balanced", label: "Balanced approach - moderate returns with moderate risk", score: 2 },
        { value: "avoiding-losses", label: "Avoiding losses, even if returns are lower", score: 0 },
      ],
    },
    {
      id: "quickGains",
      section: "Risk Tolerance",
      question: "If an investment doubles in value quickly, what would you do?",
      type: "radio",
      options: [
        { value: "buy-more", label: "Buy more - it's performing well", score: 4 },
        { value: "hold", label: "Hold and monitor closely", score: 3 },
        { value: "sell-partial", label: "Sell partially to book some profits", score: 2 },
        { value: "sell-all", label: "Sell all to secure the gains", score: 1 },
      ],
    },
    {
      id: "volatilityComfort",
      section: "Risk Tolerance",
      question: "How comfortable are you with investment volatility (ups and downs)?",
      type: "radio",
      options: [
        { value: "very-comfortable", label: "Very comfortable - I understand it's normal", score: 4 },
        { value: "comfortable", label: "Comfortable for long-term goals", score: 3 },
        { value: "somewhat-comfortable", label: "Somewhat comfortable with moderate volatility", score: 2 },
        { value: "uncomfortable", label: "Uncomfortable - prefer stable returns", score: 1 },
        { value: "very-uncomfortable", label: "Very uncomfortable - avoid volatility", score: 0 },
      ],
    },

    // Section C - Financial Capacity
    {
      id: "incomeStability",
      section: "Financial Capacity",
      question: "How stable is your current income?",
      type: "radio",
      options: [
        { value: "very-stable-growing", label: "Very stable and growing", score: 4 },
        { value: "stable", label: "Stable with regular increments", score: 3 },
        { value: "somewhat-stable", label: "Somewhat stable", score: 2 },
        { value: "variable", label: "Variable (seasonal/commission based)", score: 1 },
        { value: "unpredictable", label: "Unpredictable", score: 0 },
      ],
    },
    {
      id: "emergencyFund",
      section: "Financial Capacity",
      question: "Do you have an emergency fund covering 6+ months of expenses?",
      type: "radio",
      options: [
        { value: "yes-adequate", label: "Yes, adequately covered", score: 3 },
        { value: "yes-partial", label: "Yes, but partially (3-6 months)", score: 2 },
        { value: "building", label: "Currently building one", score: 1 },
        { value: "no", label: "No emergency fund yet", score: 0 },
      ],
    },
    {
      id: "investmentPortion",
      section: "Financial Capacity",
      question: "What percentage of your monthly income can you comfortably invest?",
      type: "select",
      options: [
        { value: "over-50", label: "Over 50%", score: 4 },
        { value: "25-50", label: "25-50%", score: 3 },
        { value: "10-25", label: "10-25%", score: 2 },
        { value: "5-10", label: "5-10%", score: 1 },
        { value: "under-5", label: "Under 5%", score: 0 },
      ],
    },
    {
      id: "currentLiabilities",
      section: "Financial Capacity",
      question: "What is your current liability level?",
      type: "radio",
      options: [
        { value: "low", label: "Low - minimal debts/EMIs", score: 3 },
        { value: "moderate", label: "Moderate - manageable EMIs", score: 2 },
        { value: "high", label: "High - significant loan commitments", score: 1 },
        { value: "very-high", label: "Very high - majority of income goes to EMIs", score: 0 },
      ],
    },

    // Section D - Investment Knowledge
    {
      id: "financialKnowledge",
      section: "Investment Knowledge",
      question: "How would you rate your financial and investment knowledge?",
      type: "radio",
      options: [
        { value: "expert", label: "Expert - I actively manage complex portfolios", score: 4 },
        { value: "advanced", label: "Advanced - Good understanding of various instruments", score: 3 },
        { value: "intermediate", label: "Intermediate - Basic understanding of mutual funds/stocks", score: 2 },
        { value: "beginner", label: "Beginner - Limited knowledge", score: 1 },
        { value: "none", label: "No knowledge - prefer guided approach", score: 0 },
      ],
    },
    {
      id: "preferredProducts",
      section: "Investment Knowledge",
      question: "Which investment products interest you? (Select all that apply)",
      type: "checkbox",
      options: [
        { value: "FDs", label: "Fixed Deposits & Bonds", score: 0 },
        { value: "Debt MF", label: "Debt Mutual Funds", score: 1 },
        { value: "Hybrid MF", label: "Hybrid Mutual Funds", score: 2 },
        { value: "Equity MF", label: "Equity Mutual Funds", score: 3 },
        { value: "Stocks", label: "Direct Stocks", score: 4 },
        { value: "Index", label: "Index & ETF Funds", score: 2 },
        { value: "Gold", label: "Gold & International Funds", score: 3 },
        { value: "REITs", label: "Real Estate Investment Trusts", score: 3 },
      ],
    },
    {
      id: "pastExperience",
      section: "Investment Knowledge",
      question: "What best describes your past investment experience?",
      type: "radio",
      options: [
        { value: "diverse-advanced", label: "Diverse portfolio with equity, alternatives, and derivatives", score: 4 },
        { value: "equity-heavy", label: "High exposure to equity mutual funds and stocks", score: 3 },
        { value: "balanced-mix", label: "Mix of debt and equity mutual funds", score: 2 },
        { value: "conservative-only", label: "Only safe products like FDs and debt funds", score: 1 },
        { value: "no-experience", label: "No investment experience", score: 0 },
      ],
    },
  ];

  const calculateRiskScore = (data: FormData): { category: string; score: number; explanation: string; profile: string } => {
    let totalScore = 0;
    let maxPossibleScore = 0;

    questions.forEach((question) => {
      const fieldValue = data[question.id as keyof FormData];

      if (question.type === "checkbox") {
        const selectedProducts = fieldValue as string[];
        if (selectedProducts && selectedProducts.length > 0) {
          const productScores = selectedProducts.map(
            (product) => question.options.find((opt) => opt.value === product)?.score || 0
          );
          const avgScore = productScores.reduce((sum, score) => sum + score, 0) / productScores.length;
          totalScore += avgScore;
          maxPossibleScore += 4;
        } else {
          maxPossibleScore += 4;
        }
      } else {
        const selectedOption = question.options.find((opt) => opt.value === fieldValue);
        const score = selectedOption?.score || 0;
        totalScore += score;
        maxPossibleScore += Math.max(...question.options.map((opt) => opt.score));
      }
    });

    const scorePercentage = (totalScore / maxPossibleScore) * 100;
    let category: string;
    let explanation: string;
    let profile: string;

    if (scorePercentage >= 70) {
      category = "Aggressive";
      explanation = "You have a high tolerance for market volatility and prioritize long-term capital growth over short-term fluctuations.";
      profile = "Optimized for equity mutual funds, index funds, and mid/small-cap allocations with a 7+ year horizon.";
    } else if (scorePercentage >= 40) {
      category = "Moderate";
      explanation = "You prefer a balanced approach, seeking meaningful equity growth while maintaining stability through hybrid and debt allocations.";
      profile = "Optimized for balanced advantage funds, multi-asset allocation, and large-cap equity combinations.";
    } else {
      category = "Conservative";
      explanation = "Capital protection and low volatility are your primary goals. You prefer stable, predictable returns.";
      profile = "Optimized for high-quality debt mutual funds, banking/PSU debt, and conservative hybrid solutions.";
    }

    const scoreOutOf40 = Math.round((totalScore / maxPossibleScore) * 40);

    return {
      category,
      score: scoreOutOf40,
      explanation,
      profile,
    };
  };

  const handleStart = () => {
    playDingSound();
    setCurrentQuestion(0);
    setStep("questionnaire");
  };

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setFormData((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setStep("contact");
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const computedResult = calculateRiskScore(formData);

      const assessmentData = {
        name: formData.name || user?.user_metadata?.full_name || "Client",
        email: formData.email || user?.email || "",
        phone: formData.phone || "",
        age_group: formData.ageGroup,
        financial_goal: formData.financialGoal,
        investment_horizon: formData.investmentHorizon,
        market_loss_reaction: formData.marketLossReaction,
        expected_returns: formData.expectedReturns,
        income_stability: formData.incomeStability,
        investment_portion: formData.investmentPortion,
        emergency_fund: formData.emergencyFund === "yes",
        investment_experience: formData.investmentExperience,
        preferred_products: formData.preferredProducts,
        risk_score: computedResult.score,
        risk_category: computedResult.category,
        user_id: user?.id,
      };

      let error;
      if (isEditMode && existingAssessment?.id) {
        const { error: updateError } = await supabase
          .from("risk_assessments")
          .update(assessmentData)
          .eq("id", existingAssessment.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from("risk_assessments")
          .insert(assessmentData);
        error = insertError;
      }

      if (error) throw error;

      setRiskResult(computedResult);
      setStep("results");

      if (onComplete) onComplete();

      toast({
        title: isEditMode ? "Assessment Updated!" : "Assessment Complete!",
        description: `Your profile has been saved as ${computedResult.category} (${computedResult.score}/40).`,
      });
    } catch (error: any) {
      console.error("Error submitting assessment:", error);
      toast({
        title: "Submission Error",
        description: error?.message || "Failed to submit assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentQuestionData = questions[currentQuestion];
  const currentAnswer = currentQuestionData ? formData[currentQuestionData.id as keyof FormData] : null;
  const isCurrentQuestionAnswered =
    currentAnswer &&
    (typeof currentAnswer === "string"
      ? currentAnswer.length > 0
      : Array.isArray(currentAnswer)
      ? currentAnswer.length > 0
      : false);

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case "Aggressive":
        return "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400";
      case "Moderate":
        return "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400";
      case "Conservative":
      default:
        return "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400";
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-12 text-center">
        <Loader2 className="size-8 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Loading your risk assessment...</p>
      </div>
    );
  }

  // STEP 1: START SCREEN (REVIEW EXISTING OR START NEW)
  if (step === "start") {
    const scoreOutOf40 = existingAssessment
      ? existingAssessment.risk_score > 40
        ? Math.round((existingAssessment.risk_score / 100) * 40)
        : existingAssessment.risk_score
      : 0;

    return (
      <div className="p-6 sm:p-8 space-y-6 text-center">
        {/* Top Icon Badge */}
        <div className="mx-auto size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
          {existingAssessment ? <ShieldCheck className="size-8" /> : <Sparkles className="size-8" />}
        </div>

        {/* Header */}
        <div className="space-y-2">
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold px-3 py-1"
          >
            {existingAssessment ? "Saved Investor Profile" : "60-Second Investor Profiling"}
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground font-poppins">
            {existingAssessment ? "Your Risk Profile" : "Discover Your Risk Profile"}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
            {existingAssessment
              ? "Your current investment profile is stored in your account. Review your allocation below or retake the assessment anytime."
              : "Complete our structured questionnaire to establish your risk tolerance, investment horizon, and tailored mutual fund strategy."}
          </p>
        </div>

        {/* Existing Assessment Summary Card */}
        {existingAssessment && (
          <div className="border border-border/80 bg-card rounded-2xl p-5 sm:p-6 space-y-5 text-left shadow-xs">
            {/* Category & Score Row */}
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Investor Category
                </span>
                <div className="mt-1">
                  <Badge
                    variant="outline"
                    className={cn("text-xs sm:text-sm font-semibold px-3 py-1", getCategoryBadgeClass(existingAssessment.risk_category))}
                  >
                    {existingAssessment.risk_category} Investor
                  </Badge>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Risk Score
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-foreground mt-0.5">
                  {scoreOutOf40}{" "}
                  <span className="text-xs sm:text-sm font-normal text-muted-foreground">/ 40</span>
                </div>
              </div>
            </div>

            {/* Score Progress Gauge */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                <span>Conservative (0-15)</span>
                <span>Moderate (16-27)</span>
                <span>Aggressive (28-40)</span>
              </div>
              <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.max(5, (scoreOutOf40 / 40) * 100))}%` }}
                />
              </div>
            </div>

            {/* Timestamps */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-muted-foreground/70" />
                Updated: {new Date(existingAssessment.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
              </span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="size-3.5" /> Active in Dashboard
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          <Button
            variant="shimmer"
            size="lg"
            onClick={() => {
              setIsEditMode(!!existingAssessment);
              handleStart();
            }}
            className="w-full h-12 text-base font-semibold shadow-md"
          >
            {existingAssessment ? (
              <>
                <RefreshCw className="mr-2 size-4.5" />
                Update / Retake Assessment
              </>
            ) : (
              <>
                Start Assessment
                <ArrowRight className="ml-2 size-4.5" />
              </>
            )}
          </Button>

          {closeModal && (
            <Button
              variant="outline"
              size="lg"
              onClick={closeModal}
              className="w-full h-11 border-border/80 hover:bg-muted text-foreground"
            >
              Close & View Dashboard
            </Button>
          )}
        </div>

        {/* Security & DPDP Compliance Note */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-1">
          <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Results securely encrypted under AMFI and DPDP compliance standards.</span>
        </div>
      </div>
    );
  }

  // STEP 2: QUESTIONNAIRE
  if (step === "questionnaire" && currentQuestionData) {
    const progressPercent = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="p-6 sm:p-8 space-y-6">
        {/* Progress & Section Header */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold px-3 py-1"
            >
              {currentQuestionData.section}
            </Badge>
            <span className="text-xs text-muted-foreground font-medium">
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Title */}
        <div>
          <h3 className="text-xl sm:text-2xl font-bold font-poppins text-foreground leading-snug">
            {currentQuestionData.question}
          </h3>
        </div>

        {/* Input Types */}
        <div className="space-y-3 pt-1">
          {currentQuestionData.type === "select" && (
            <Select
              value={currentAnswer as string}
              onValueChange={(val) => handleAnswerChange(currentQuestionData.id, val)}
            >
              <SelectTrigger className="h-12 text-base rounded-xl border-border/80 focus:ring-emerald-500/20 bg-background text-foreground">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover text-popover-foreground">
                {currentQuestionData.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-sm py-2.5">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {currentQuestionData.type === "radio" && (
            <div className="grid gap-2.5">
              {currentQuestionData.options.map((opt) => {
                const isSelected = currentAnswer === opt.value;
                return (
                  <div
                    key={opt.value}
                    onClick={() => handleAnswerChange(currentQuestionData.id, opt.value)}
                    className={cn(
                      "flex items-center p-3.5 sm:p-4 rounded-xl border text-sm sm:text-base cursor-pointer transition-all duration-200",
                      isSelected
                        ? "border-emerald-600 bg-emerald-500/10 text-foreground ring-1 ring-emerald-500/30 font-medium"
                        : "border-border/80 bg-muted/20 hover:bg-muted/50 text-foreground hover:border-border"
                    )}
                  >
                    <div
                      className={cn(
                        "size-5 rounded-full border-2 mr-3.5 flex items-center justify-center shrink-0 transition-colors",
                        isSelected ? "border-emerald-600 bg-emerald-600" : "border-muted-foreground/40 bg-background"
                      )}
                    >
                      {isSelected && <div className="size-2 rounded-full bg-white" />}
                    </div>
                    <span className="flex-1 leading-snug">{opt.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {currentQuestionData.type === "checkbox" && (
            <div className="grid gap-2.5">
              {currentQuestionData.options.map((opt) => {
                const selectedList = (currentAnswer as string[]) || [];
                const isChecked = selectedList.includes(opt.value);

                return (
                  <div
                    key={opt.value}
                    onClick={() => {
                      if (isChecked) {
                        handleAnswerChange(
                          currentQuestionData.id,
                          selectedList.filter((v) => v !== opt.value)
                        );
                      } else {
                        handleAnswerChange(currentQuestionData.id, [...selectedList, opt.value]);
                      }
                    }}
                    className={cn(
                      "flex items-center p-3.5 sm:p-4 rounded-xl border text-sm sm:text-base cursor-pointer transition-all duration-200",
                      isChecked
                        ? "border-emerald-600 bg-emerald-500/10 text-foreground ring-1 ring-emerald-500/30 font-medium"
                        : "border-border/80 bg-muted/20 hover:bg-muted/50 text-foreground hover:border-border"
                    )}
                  >
                    <Checkbox
                      checked={isChecked}
                      className="mr-3.5 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
                    />
                    <span className="flex-1 leading-snug">{opt.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-border/60">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="rounded-xl border-border/80 text-foreground"
          >
            <ArrowLeft className="mr-2 size-4" />
            Previous
          </Button>

          <Button
            variant="shimmer"
            onClick={handleNext}
            disabled={!isCurrentQuestionAnswered}
            className="rounded-xl font-semibold px-6 shadow-sm"
          >
            {currentQuestion === questions.length - 1 ? "Complete" : "Next"}
            <ArrowRight className="ml-2 size-4" />
          </Button>
        </div>
      </div>
    );
  }

  // STEP 3: CONTACT / REVIEW DETAILS SCREEN
  if (step === "contact") {
    return (
      <div className="p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto size-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
            <CheckCircle2 className="size-7" />
          </div>
          <h3 className="text-2xl font-bold font-poppins text-foreground">
            Almost Done! Calculate Your Profile
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Please confirm your contact details to save your risk assessment to your client account.
          </p>
        </div>

        <form onSubmit={handleContactSubmit} className="space-y-4 max-w-md mx-auto">
          <div className="space-y-2">
            <Label htmlFor="assess-name" className="text-sm font-medium text-foreground">
              Full Name <span className="text-emerald-600">*</span>
            </Label>
            <Input
              id="assess-name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Rahul Sharma"
              className="rounded-xl h-11 border-border/80 bg-background text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assess-email" className="text-sm font-medium text-foreground">
              Email Address <span className="text-emerald-600">*</span>
            </Label>
            <Input
              id="assess-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="rahul@example.com"
              className="rounded-xl h-11 border-border/80 bg-background text-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assess-phone" className="text-sm font-medium text-foreground">
              Phone Number <span className="text-emerald-600">*</span>
            </Label>
            <Input
              id="assess-phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+91 98765 43210"
              className="rounded-xl h-11 border-border/80 bg-background text-foreground"
            />
          </div>

          <div className="pt-2 space-y-3">
            <Button
              variant="shimmer"
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full h-12 rounded-xl text-base font-semibold shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving Assessment...
                </>
              ) : (
                <>
                  Confirm & Calculate Risk Profile
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep("questionnaire")}
              className="w-full text-xs text-muted-foreground hover:text-foreground"
            >
              ← Back to Questions
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // STEP 4: RESULTS SCREEN
  if (step === "results" && riskResult) {
    return (
      <div className="p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
            <CheckCircle2 className="size-8" />
          </div>

          <Badge
            variant="outline"
            className={cn("text-xs font-semibold px-3 py-1", getCategoryBadgeClass(riskResult.category))}
          >
            {riskResult.category} Investor
          </Badge>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground font-poppins">
            Risk Tolerance Score: {riskResult.score}/40
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Your results have been saved and your dashboard recommendations have been updated.
          </p>
        </div>

        {/* Detailed Breakdown Card */}
        <div className="border border-border/80 bg-card rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
          <h4 className="font-semibold text-foreground flex items-center text-sm">
            <Sparkles className="size-4 mr-2 text-emerald-600 dark:text-emerald-400" />
            Allocation Strategy
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {riskResult.explanation}
          </p>
          <div className="pt-2 border-t border-border/60">
            <p className="text-xs text-foreground/80 font-medium">
              Target Framework: <span className="text-muted-foreground">{riskResult.profile}</span>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-2">
          {closeModal && (
            <Button
              variant="shimmer"
              size="lg"
              onClick={closeModal}
              className="w-full h-12 text-base font-semibold shadow-md"
            >
              Return to Dashboard
              <ArrowRight className="ml-2 size-4" />
            </Button>
          )}

          <a
            href={`https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20just%20completed%20my%20risk%20assessment%20on%20Merchant%20Wealth%20with%20a%20score%20of%20${riskResult.score}/40%20(${riskResult.category}%20Investor).`}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button
              variant="outline"
              size="lg"
              className="w-full h-11 border-border/80 hover:bg-muted text-foreground"
            >
              Discuss Allocation with Hasan on WhatsApp
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return null;
}
