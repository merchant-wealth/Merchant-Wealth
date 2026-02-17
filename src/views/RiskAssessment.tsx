import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight, CheckCircle, Play, Edit2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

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

const RiskAssessment = ({ onComplete, closeModal }: RiskAssessmentProps) => {
  const { user, loading } = useAuth();
  const [step, setStep] = useState<'start' | 'questionnaire' | 'contact' | 'results'>('start');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    ageGroup: '',
    financialGoal: '',
    investmentHorizon: '',
    marketLossReaction: '',
    expectedReturns: '',
    incomeStability: '',
    investmentPortion: '',
    emergencyFund: '',
    investmentExperience: '',
    preferredProducts: []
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
        .from('risk_assessments')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setExistingAssessment(data);
        // Pre-fill form data from existing assessment
        setFormData({
          name: data.name,
          email: data.email,
          phone: data.phone,
          ageGroup: data.age_group,
          financialGoal: data.financial_goal,
          investmentHorizon: data.investment_horizon,
          marketLossReaction: data.market_loss_reaction,
          expectedReturns: data.expected_returns,
          incomeStability: data.income_stability,
          investmentPortion: data.investment_portion,
          emergencyFund: data.emergency_fund ? 'yes' : 'no',
          investmentExperience: data.investment_experience,
          preferredProducts: data.preferred_products || []
        });
      }
    } catch (error) {
      console.error('Error loading existing assessment:', error);
    }
  };

  const playDingSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRiIBAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQbewwAAvN7fXnDr6GhqaGr+aWhqam+bnp6ho6Kho5+fpqOkoKSjoaehpKKmnqOeowTAADwBbAoAEQABAAE=');
    audio.play().catch(() => { }); // Ignore errors if audio can't play
  };

  const questions = [
    // Section A - Personal & Goals
    {
      id: 'ageGroup',
      section: 'Personal & Goals',
      question: 'What is your age group?',
      type: 'select',
      options: [
        { value: 'under-25', label: 'Under 25', score: 4 },
        { value: '25-35', label: '25-35', score: 3 },
        { value: '36-45', label: '36-45', score: 2 },
        { value: '46-55', label: '46-55', score: 1 },
        { value: 'over-55', label: 'Over 55', score: 0 }
      ]
    },
    {
      id: 'financialGoal',
      section: 'Personal & Goals',
      question: 'What is your primary financial goal?',
      type: 'radio',
      options: [
        { value: 'wealth-creation', label: 'Long-term wealth creation', score: 4 },
        { value: 'retirement', label: 'Retirement planning', score: 3 },
        { value: 'children-education', label: 'Children\'s education', score: 3 },
        { value: 'regular-income', label: 'Regular income generation', score: 1 },
        { value: 'capital-preservation', label: 'Capital preservation', score: 0 }
      ]
    },
    {
      id: 'investmentHorizon',
      section: 'Personal & Goals',
      question: 'What is your investment time horizon?',
      type: 'select',
      options: [
        { value: 'over-10-years', label: 'Over 10 years', score: 4 },
        { value: '5-10-years', label: '5-10 years', score: 3 },
        { value: '3-5-years', label: '3-5 years', score: 2 },
        { value: '1-3-years', label: '1-3 years', score: 1 },
        { value: 'under-1-year', label: 'Under 1 year', score: 0 }
      ]
    },
    {
      id: 'majorExpenses',
      section: 'Personal & Goals',
      question: 'Do you have any major expenses planned in the next 3-5 years?',
      type: 'radio',
      options: [
        { value: 'no', label: 'No major expenses planned', score: 3 },
        { value: 'minor', label: 'Minor expenses (manageable from other sources)', score: 2 },
        { value: 'moderate', label: 'Moderate expenses (may need some investments)', score: 1 },
        { value: 'major', label: 'Major expenses (house, wedding, etc.)', score: 0 }
      ]
    },

    // Section B - Risk Tolerance (Psychological)
    {
      id: 'marketLossReaction',
      section: 'Risk Tolerance',
      question: 'How would you react to a 15-20% market correction in your portfolio?',
      type: 'radio',
      options: [
        { value: 'invest-more', label: 'Invest more to take advantage of lower prices', score: 4 },
        { value: 'hold-firm', label: 'Hold firm and wait for recovery', score: 3 },
        { value: 'slightly-concerned', label: 'Feel concerned but continue investing', score: 2 },
        { value: 'very-concerned', label: 'Feel very concerned and reduce investments', score: 1 },
        { value: 'panic-sell', label: 'Panic and sell to prevent further losses', score: 0 }
      ]
    },
    {
      id: 'lossVsGain',
      section: 'Risk Tolerance',
      question: 'What\'s more important to you?',
      type: 'radio',
      options: [
        { value: 'higher-returns', label: 'Achieving higher returns, even with risk of losses', score: 4 },
        { value: 'balanced', label: 'Balanced approach - moderate returns with moderate risk', score: 2 },
        { value: 'avoiding-losses', label: 'Avoiding losses, even if returns are lower', score: 0 }
      ]
    },
    {
      id: 'quickGains',
      section: 'Risk Tolerance',
      question: 'If an investment doubles in value quickly, what would you do?',
      type: 'radio',
      options: [
        { value: 'buy-more', label: 'Buy more - it\'s performing well', score: 4 },
        { value: 'hold', label: 'Hold and monitor closely', score: 3 },
        { value: 'sell-partial', label: 'Sell partially to book some profits', score: 2 },
        { value: 'sell-all', label: 'Sell all to secure the gains', score: 1 }
      ]
    },
    {
      id: 'volatilityComfort',
      section: 'Risk Tolerance',
      question: 'How comfortable are you with investment volatility (ups and downs)?',
      type: 'radio',
      options: [
        { value: 'very-comfortable', label: 'Very comfortable - I understand it\'s normal', score: 4 },
        { value: 'comfortable', label: 'Comfortable for long-term goals', score: 3 },
        { value: 'somewhat-comfortable', label: 'Somewhat comfortable with moderate volatility', score: 2 },
        { value: 'uncomfortable', label: 'Uncomfortable - prefer stable returns', score: 1 },
        { value: 'very-uncomfortable', label: 'Very uncomfortable - avoid volatility', score: 0 }
      ]
    },

    // Section C - Financial Capacity
    {
      id: 'incomeStability',
      section: 'Financial Capacity',
      question: 'How stable is your current income?',
      type: 'radio',
      options: [
        { value: 'very-stable-growing', label: 'Very stable and growing', score: 4 },
        { value: 'stable', label: 'Stable with regular increments', score: 3 },
        { value: 'somewhat-stable', label: 'Somewhat stable', score: 2 },
        { value: 'variable', label: 'Variable (seasonal/commission based)', score: 1 },
        { value: 'unpredictable', label: 'Unpredictable', score: 0 }
      ]
    },
    {
      id: 'emergencyFund',
      section: 'Financial Capacity',
      question: 'Do you have an emergency fund covering 6+ months of expenses?',
      type: 'radio',
      options: [
        { value: 'yes-adequate', label: 'Yes, adequately covered', score: 3 },
        { value: 'yes-partial', label: 'Yes, but partially (3-6 months)', score: 2 },
        { value: 'building', label: 'Currently building one', score: 1 },
        { value: 'no', label: 'No emergency fund yet', score: 0 }
      ]
    },
    {
      id: 'investmentPortion',
      section: 'Financial Capacity',
      question: 'What percentage of your monthly income can you comfortably invest?',
      type: 'select',
      options: [
        { value: 'over-50', label: 'Over 50%', score: 4 },
        { value: '25-50', label: '25-50%', score: 3 },
        { value: '10-25', label: '10-25%', score: 2 },
        { value: '5-10', label: '5-10%', score: 1 },
        { value: 'under-5', label: 'Under 5%', score: 0 }
      ]
    },
    {
      id: 'currentLiabilities',
      section: 'Financial Capacity',
      question: 'What is your current liability level?',
      type: 'radio',
      options: [
        { value: 'low', label: 'Low - minimal debts/EMIs', score: 3 },
        { value: 'moderate', label: 'Moderate - manageable EMIs', score: 2 },
        { value: 'high', label: 'High - significant loan commitments', score: 1 },
        { value: 'very-high', label: 'Very high - majority of income goes to EMIs', score: 0 }
      ]
    },

    // Section D - Investment Knowledge & Preference
    {
      id: 'financialKnowledge',
      section: 'Investment Knowledge',
      question: 'How would you rate your financial and investment knowledge?',
      type: 'radio',
      options: [
        { value: 'expert', label: 'Expert - I actively manage complex portfolios', score: 4 },
        { value: 'advanced', label: 'Advanced - Good understanding of various instruments', score: 3 },
        { value: 'intermediate', label: 'Intermediate - Basic understanding of mutual funds/stocks', score: 2 },
        { value: 'beginner', label: 'Beginner - Limited knowledge', score: 1 },
        { value: 'none', label: 'No knowledge - prefer guided approach', score: 0 }
      ]
    },
    {
      id: 'preferredProducts',
      section: 'Investment Knowledge',
      question: 'Which investment products interest you? (Select all that apply)',
      type: 'checkbox',
      options: [
        { value: 'FDs', label: 'Fixed Deposits & Bonds', score: 0 },
        { value: 'Debt MF', label: 'Debt Mutual Funds', score: 1 },
        { value: 'Hybrid MF', label: 'Hybrid Mutual Funds', score: 2 },
        { value: 'Equity MF', label: 'Equity Mutual Funds', score: 3 },
        { value: 'Stocks', label: 'Direct Stocks', score: 4 },
        { value: 'PMS', label: 'Portfolio Management Services', score: 4 },
        { value: 'AIFs', label: 'Alternative Investment Funds', score: 4 },
        { value: 'REITs', label: 'Real Estate Investment Trusts', score: 3 }
      ]
    },
    {
      id: 'pastExperience',
      section: 'Investment Knowledge',
      question: 'What best describes your past investment experience?',
      type: 'radio',
      options: [
        { value: 'diverse-advanced', label: 'Diverse portfolio with equity, alternatives, and derivatives', score: 4 },
        { value: 'equity-heavy', label: 'High exposure to equity mutual funds and stocks', score: 3 },
        { value: 'balanced-mix', label: 'Mix of debt and equity mutual funds', score: 2 },
        { value: 'conservative-only', label: 'Only safe products like FDs and debt funds', score: 1 },
        { value: 'no-experience', label: 'No investment experience', score: 0 }
      ]
    }
  ];

  const calculateRiskScore = (data: FormData): { category: string; score: number; explanation: string; profile: string } => {
    let totalScore = 0;
    let maxPossibleScore = 0;

    // Calculate score for each answer with section weighting
    questions.forEach(question => {
      const fieldValue = data[question.id as keyof FormData];

      if (question.type === 'checkbox') {
        // For checkbox (preferred products), take average score of selected items
        const selectedProducts = fieldValue as string[];
        if (selectedProducts.length > 0) {
          const productScores = selectedProducts.map(product =>
            question.options.find(opt => opt.value === product)?.score || 0
          );
          const avgScore = productScores.reduce((sum, score) => sum + score, 0) / productScores.length;
          totalScore += avgScore;
          maxPossibleScore += 4; // Max score for checkbox questions
        } else {
          maxPossibleScore += 4;
        }
      } else {
        // For radio and select questions
        const selectedOption = question.options.find(opt => opt.value === fieldValue);
        const score = selectedOption?.score || 0;
        totalScore += score;
        maxPossibleScore += Math.max(...question.options.map(opt => opt.score));
      }
    });

    // Convert to percentage and then to category
    const scorePercentage = (totalScore / maxPossibleScore) * 100;

    let category: string;
    let explanation: string;
    let profile: string;

    // Enhanced categorization with more nuanced scoring
    if (scorePercentage >= 70) {
      category = 'Aggressive';
      explanation = 'You have a high risk tolerance and strong financial capacity. You can handle significant market volatility in pursuit of higher returns. Your investment horizon is long-term, and you have the knowledge and experience to navigate complex investment products.';
      profile = `Profile: You are an experienced investor with stable finances, long-term goals, and strong risk appetite. You're comfortable with market volatility and prefer equity-heavy portfolios with potential exposure to alternatives like PMS, AIFs, and direct stocks. Your strong financial position allows you to take calculated risks for wealth creation.`;
    } else if (scorePercentage >= 40) {
      category = 'Moderate';
      explanation = 'You have a balanced approach to risk and return with moderate financial capacity. You can handle some market fluctuations but prefer a diversified approach. You seek growth while maintaining some stability in your portfolio.';
      profile = `Profile: You are a balanced investor who wants growth but with managed risk. You prefer a diversified portfolio mixing equity and debt instruments. While you can handle moderate volatility, you value stability and consistent performance. Hybrid mutual funds and balanced portfolios suit your investment style.`;
    } else {
      category = 'Conservative';
      explanation = 'You prefer capital preservation over high returns and have a low risk tolerance. Your focus is on protecting your wealth while earning steady, predictable returns. You value financial security and stability above aggressive growth.';
      profile = `Profile: You are a conservative investor who prioritizes capital protection and steady returns. Your preference is for low-risk instruments like debt funds, FDs, and conservative hybrid funds. You have shorter investment horizons or lower risk capacity, making stability more important than high growth potential.`;
    }

    // Generate personalized insights based on answers
    const insights = generatePersonalizedInsights(data);

    // Scale to 40
    const scoreOutOf40 = Math.round((totalScore / maxPossibleScore) * 40);

    return {
      category,
      score: scoreOutOf40,
      explanation,
      profile: `${profile}\n\n${insights}`
    };
  };

  const generatePersonalizedInsights = (data: FormData): string => {
    let insights = "Personalized Recommendations:\n";

    // Age-based insights
    if (data.ageGroup === 'under-25' || data.ageGroup === '25-35') {
      insights += "• Your young age is a significant advantage - you have time to ride out market volatility and benefit from compounding.\n";
    }

    // Goal-based insights
    if (data.financialGoal === 'wealth-creation') {
      insights += "• For wealth creation, consider a higher equity allocation with systematic investing through SIPs.\n";
    } else if (data.financialGoal === 'retirement') {
      insights += "• For retirement planning, focus on long-term wealth accumulation with gradually reducing equity exposure as you near retirement.\n";
    }

    // Emergency fund insights
    if (data.emergencyFund === 'no') {
      insights += "• Priority: Build an emergency fund before aggressive investing to avoid premature withdrawals.\n";
    }

    // Income stability insights
    if (data.incomeStability === 'variable' || data.incomeStability === 'unpredictable') {
      insights += "• With variable income, maintain higher liquidity and consider flexible investment options.\n";
    }

    return insights;
  };

  const handleStart = () => {
    playDingSound();
    setStep('questionnaire');
  };

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setStep('contact');
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const riskResult = calculateRiskScore(formData);

      const assessmentData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        age_group: formData.ageGroup,
        financial_goal: formData.financialGoal,
        investment_horizon: formData.investmentHorizon,
        market_loss_reaction: formData.marketLossReaction,
        expected_returns: formData.expectedReturns,
        income_stability: formData.incomeStability,
        investment_portion: formData.investmentPortion,
        emergency_fund: formData.emergencyFund === 'yes',
        investment_experience: formData.investmentExperience,
        preferred_products: formData.preferredProducts,
        risk_score: riskResult.score,
        risk_category: riskResult.category,
        user_id: user?.id
      };

      let error;
      if (isEditMode && existingAssessment) {
        // Update existing assessment
        const { error: updateError } = await supabase
          .from('risk_assessments')
          .update(assessmentData)
          .eq('id', existingAssessment.id);
        error = updateError;
      } else {
        // Insert new assessment
        const { error: insertError } = await supabase
          .from('risk_assessments')
          .insert(assessmentData);
        error = insertError;
      }

      if (error) throw error;

      setRiskResult(riskResult);
      setStep('results');

      // Notify parent to refresh dashboard data
      if (onComplete) onComplete();

      toast({
        title: isEditMode ? "Assessment Updated!" : "Assessment Complete!",
        description: "Your risk profile has been calculated successfully.",
      });
    } catch (error) {
      console.error('Error submitting assessment:', error);
      toast({
        title: "Error",
        description: "Failed to submit assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentQuestionData = questions[currentQuestion];
  const currentAnswer = formData[currentQuestionData?.id as keyof FormData];
  const isCurrentQuestionAnswered = currentAnswer &&
    (typeof currentAnswer === 'string' ? currentAnswer.length > 0 :
      Array.isArray(currentAnswer) ? currentAnswer.length > 0 : false);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect non-authenticated users for questionnaire
  useEffect(() => {
    if (!user && step !== 'start') {
      router.push("/auth");
    }
  }, [user, step, router]);

  if (!user && step !== 'start') return null;

  if (step === 'start') {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full shadow-elegant">
          <CardHeader className="text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center">
              {existingAssessment ? <Edit2 className="w-8 h-8 text-secondary" /> : <Play className="w-8 h-8 text-secondary" />}
            </div>
            <CardTitle className="text-3xl font-poppins text-primary">
              Risk Profile Assessment
            </CardTitle>
            {existingAssessment ? (
              <div className="space-y-4">
                <p className="text-muted-foreground text-lg leading-relaxed">
                  You have an existing risk profile. You can review it below or update it by retaking the assessment.
                </p>
                <div className="bg-secondary/10 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">Current Risk Category:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${existingAssessment.risk_category === 'Conservative' ? 'bg-green-100 text-green-800' :
                      existingAssessment.risk_category === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                      {existingAssessment.risk_category}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Risk Score:</span>
                    <span className="text-lg font-bold">{existingAssessment.risk_score > 40 ? Math.round((existingAssessment.risk_score / 100) * 40) : existingAssessment.risk_score}/40</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Last updated: {new Date(existingAssessment.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-lg leading-relaxed">
                Discover your investment risk tolerance with our comprehensive questionnaire.
                This assessment will help us understand your financial goals and recommend
                suitable investment strategies.
              </p>
            )}
          </CardHeader>
          <CardContent className="text-center space-y-4">
            {existingAssessment ? (
              <div className="space-y-3">
                <Button
                  size="lg"
                  onClick={() => {
                    setIsEditMode(true);
                    handleStart();
                  }}
                  className="bg-secondary hover:bg-secondary-light text-secondary-foreground px-12 py-4 text-lg font-semibold shadow-lg hover:shadow-glow transition-all duration-300 w-full"
                >
                  Update Assessment
                  <Edit2 className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => closeModal ? closeModal() : router.push('/dashboard')}
                  className="w-full"
                >
                  View Dashboard
                </Button>
              </div>
            ) : (
              <Button
                size="lg"
                onClick={handleStart}
                className="bg-secondary hover:bg-secondary-light text-secondary-foreground px-12 py-4 text-lg font-semibold shadow-lg hover:shadow-glow transition-all duration-300"
              >
                Start Assessment
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            )}
            <p className="text-sm text-muted-foreground mt-4">
              {user ? 'Your results will be saved to your account' : 'Sign in to save your results'}
            </p>
            {!user && (
              <Button
                variant="link"
                onClick={() => router.push('/auth')}
              >
                Join Merchant Wealth
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'questionnaire') {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full shadow-elegant">
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-secondary">
                  {currentQuestionData.section}
                </span>
                <br />
                Question {currentQuestion + 1} of {questions.length}
              </div>
              <div className="w-32 h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-secondary to-accent transition-all duration-500"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
            <CardTitle className="text-2xl font-poppins text-primary">
              {currentQuestionData.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentQuestionData.type === 'select' && (
              <Select
                value={currentAnswer as string}
                onValueChange={(value) => handleAnswerChange(currentQuestionData.id, value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  {currentQuestionData.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {currentQuestionData.type === 'radio' && (
              <RadioGroup
                value={currentAnswer as string}
                onValueChange={(value) => handleAnswerChange(currentQuestionData.id, value)}
                className="space-y-3"
              >
                {currentQuestionData.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-3">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="cursor-pointer flex-1">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {currentQuestionData.type === 'checkbox' && (
              <div className="space-y-3">
                {currentQuestionData.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-3">
                    <Checkbox
                      id={option.value}
                      checked={(currentAnswer as string[])?.includes(option.value) || false}
                      onCheckedChange={(checked) => {
                        const currentValues = (currentAnswer as string[]) || [];
                        if (checked) {
                          handleAnswerChange(currentQuestionData.id, [...currentValues, option.value]);
                        } else {
                          handleAnswerChange(currentQuestionData.id, currentValues.filter(v => v !== option.value));
                        }
                      }}
                    />
                    <Label htmlFor={option.value} className="cursor-pointer flex-1">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>
              <Button
                onClick={handleNext}
                disabled={!isCurrentQuestionAnswered}
                className="bg-secondary hover:bg-secondary-light text-secondary-foreground"
              >
                {currentQuestion === questions.length - 1 ? 'Complete' : 'Next'}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'contact') {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full shadow-elegant">
          <CardHeader>
            <CardTitle className="text-2xl font-poppins text-primary text-center">
              Almost Done! Let's Get Your Results
            </CardTitle>
            <p className="text-muted-foreground text-center">
              Please provide your contact information to receive your personalized risk assessment.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter your phone number"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-secondary hover:bg-secondary-light text-secondary-foreground py-3 text-lg font-semibold"
              >
                {isSubmitting ? 'Processing...' : 'Get My Risk Profile'}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'results' && riskResult) {
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="max-w-3xl w-full shadow-elegant">
          <CardHeader className="text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-secondary" />
            </div>
            <CardTitle className="text-3xl font-poppins text-primary">
              Your Risk Profile: {riskResult.category}
            </CardTitle>
            <div className="text-center">
              <div className="text-4xl font-bold text-secondary mb-2">
                Score: {riskResult.score}/40
              </div>
              <div className="w-full h-4 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${riskResult.category === 'Conservative' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                    riskResult.category === 'Moderate' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                      'bg-gradient-to-r from-red-500 to-red-600'
                    }`}
                  style={{ width: `${(riskResult.score / 40) * 100}%` }}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="text-center space-y-6">
              <h3 className="text-2xl font-semibold text-primary mb-4">
                Your Complete Risk Profile
              </h3>
              <div className="bg-gradient-card rounded-xl p-6 space-y-4">
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {riskResult.explanation}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-muted/30 rounded-xl p-6 space-y-4">
                <h4 className="font-semibold text-primary flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-secondary" />
                  Your Investment Profile
                </h4>
                <div className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                  {riskResult.profile}
                </div>
              </div>

              <div className="bg-muted/30 rounded-xl p-6 space-y-4">
                <h4 className="font-semibold text-primary flex items-center">
                  <ArrowRight className="w-5 h-5 mr-2 text-secondary" />
                  Recommended Next Steps
                </h4>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-secondary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Schedule a personalized consultation with our financial advisor
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-secondary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Review investment options suited to your risk profile
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-secondary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Develop a customized investment strategy
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-secondary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    Start building your diversified portfolio
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-gradient-subtle rounded-xl p-1">
              <Button
                size="lg"
                className="w-full bg-secondary hover:bg-secondary-light text-secondary-foreground px-12 py-4 text-lg font-semibold shadow-lg hover:shadow-glow transition-all duration-300"
                onClick={() => {
                  window.location.href = 'https://wa.link/gwnzh8';
                }}
              >
                Book a Free Consultation
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Connect with our expert advisors to discuss your personalized investment strategy
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

export default RiskAssessment;