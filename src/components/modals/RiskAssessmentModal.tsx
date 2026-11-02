import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight, CheckCircle, CheckCircle2, Play, Edit2, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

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

interface RiskAssessmentModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const RiskAssessmentModal = ({ isOpen, onOpenChange }: RiskAssessmentModalProps) => {
    const { user } = useAuth();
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
    const { toast } = useToast();

    useEffect(() => {
        if (user && isOpen) {
            loadExistingAssessment();
        }
        if (!isOpen) {
            // Reset state when closed, optionally
            // setStep('start');
            // setCurrentQuestion(0);
        }
    }, [user, isOpen]);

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
        audio.play().catch(() => { });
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
        // Section B - Risk Tolerance
        {
            id: 'marketLossReaction',
            section: 'Risk Tolerance',
            question: 'How would you react to a 15-20% market correction?',
            type: 'radio',
            options: [
                { value: 'invest-more', label: 'Invest more', score: 4 },
                { value: 'hold-firm', label: 'Hold firm', score: 3 },
                { value: 'slightly-concerned', label: 'Feel concerned but continue', score: 2 },
                { value: 'very-concerned', label: 'Reduce investments', score: 1 },
                { value: 'panic-sell', label: 'Panic and sell', score: 0 }
            ]
        },
        {
            id: 'volatilityComfort',
            section: 'Risk Tolerance',
            question: 'Comfort level with investment volatility?',
            type: 'radio',
            options: [
                { value: 'very-comfortable', label: 'Very comfortable', score: 4 },
                { value: 'comfortable', label: 'Comfortable', score: 3 },
                { value: 'somewhat-comfortable', label: 'Somewhat comfortable', score: 2 },
                { value: 'uncomfortable', label: 'Uncomfortable', score: 1 },
                { value: 'very-uncomfortable', label: 'Very uncomfortable', score: 0 }
            ]
        },
        // Section C - Financial Capacity
        {
            id: 'incomeStability',
            section: 'Financial Capacity',
            question: 'How stable is your current income?',
            type: 'radio',
            options: [
                { value: 'very-stable-growing', label: 'Very stable & growing', score: 4 },
                { value: 'stable', label: 'Stable', score: 3 },
                { value: 'variable', label: 'Variable', score: 1 },
                { value: 'unpredictable', label: 'Unpredictable', score: 0 }
            ]
        },
        {
            id: 'investmentPortion',
            section: 'Financial Capacity',
            question: 'Percentage of monthly income to invest?',
            type: 'select',
            options: [
                { value: 'over-50', label: 'Over 50%', score: 4 },
                { value: '25-50', label: '25-50%', score: 3 },
                { value: '10-25', label: '10-25%', score: 2 },
                { value: 'under-10', label: 'Under 10%', score: 1 }
            ]
        },
        // Section D - Investment Knowledge
        {
            id: 'financialKnowledge',
            section: 'Investment Knowledge',
            question: 'How would you rate your investment knowledge?',
            type: 'radio',
            options: [
                { value: 'expert', label: 'Expert', score: 4 },
                { value: 'advanced', label: 'Advanced', score: 3 },
                { value: 'intermediate', label: 'Intermediate', score: 2 },
                { value: 'beginner', label: 'Beginner', score: 1 }
            ]
        },
        {
            id: 'preferredProducts',
            section: 'Investment Knowledge',
            question: 'Which products interest you? (Select all that apply)',
            type: 'checkbox',
            options: [
                { value: 'FDs', label: 'Fixed Deposits & Bonds', score: 0 },
                { value: 'Debt MF', label: 'Debt Mutual Funds', score: 1 },
                { value: 'Equity MF', label: 'Equity Mutual Funds', score: 3 },
                { value: 'Stocks', label: 'Direct Stocks', score: 4 },
                { value: 'Index', label: 'Index & Hybrid Funds', score: 2 },
            ]
        }
    ];

    const calculateRiskScore = (data: FormData): { category: string; score: number; explanation: string; profile: string } => {
        let totalScore = 0;
        let maxPossibleScore = 0;

        questions.forEach(question => {
            const fieldValue = data[question.id as keyof FormData];
            if (question.type === 'checkbox') {
                const selectedProducts = fieldValue as string[];
                if (selectedProducts && selectedProducts.length > 0) {
                    const productScores = selectedProducts.map(product =>
                        question.options.find(opt => opt.value === product)?.score || 0
                    );
                    totalScore += productScores.reduce((sum, score) => sum + score, 0) / productScores.length;
                }
                maxPossibleScore += 4;
            } else {
                const selectedOption = question.options.find(opt => opt.value === fieldValue);
                totalScore += selectedOption?.score || 0;
                maxPossibleScore += Math.max(...question.options.map(opt => opt.score));
            }
        });

        const scorePercentage = (totalScore / maxPossibleScore) * 100;
        let category, explanation, profile;

        if (scorePercentage >= 70) {
            category = 'Aggressive';
            explanation = 'High risk tolerance. You prefer high-growth investments like Equity MFs and Stocks.';
            profile = 'Optimized for long-term wealth creation with high equity exposure.';
        } else if (scorePercentage >= 40) {
            category = 'Moderate';
            explanation = 'Balanced risk tolerance. You prefer a mix of stability and growth.';
            profile = 'Optimized for balanced growth with a mix of Equity and Debt.';
        } else {
            category = 'Conservative';
            explanation = 'Low risk tolerance. You prefer stability and capital protection.';
            profile = 'Optimized for steady returns with Debt MFs and Fixed Income.';
        }

        // Scale to 40
        const scoreOutOf40 = Math.round((totalScore / maxPossibleScore) * 40);

        return { category, score: scoreOutOf40, explanation, profile };
    };

    const handleStart = () => {
        playDingSound();
        setStep('questionnaire');
    };

    const handleAnswerChange = (questionId: string, value: string | string[]) => {
        setFormData(prev => ({ ...prev, [questionId]: value }));
        // Auto-advance for single-select radio buttons after a short delay for "quick" feel
        const question = questions[currentQuestion];
        if (question.type === 'radio') {
            setTimeout(() => handleNext(), 300);
        }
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
            const result = calculateRiskScore(formData);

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
                risk_score: result.score,
                risk_category: result.category,
                user_id: user?.id
            };

            if (user) {
                await supabase.from('risk_assessments').insert(assessmentData);
            } else {
                if (typeof window !== 'undefined') {
                    localStorage.setItem('pending_risk_assessment', JSON.stringify(assessmentData));
                } 

            }

            setRiskResult(result);
            setStep('results');
            toast({ title: "Assessment Complete!", description: "Your risk profile is ready." });
        } catch (error) {
            console.error(error);
            toast({ title: "Error", description: "Failed to save result.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const currentQuestionData = questions[currentQuestion];
    const currentAnswer = formData[currentQuestionData?.id as keyof FormData];

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] border border-border/80 shadow-2xl bg-card text-card-foreground p-0 overflow-hidden">
                <DialogHeader className="sr-only">
                    <DialogTitle>Risk Profile Assessment</DialogTitle>
                    <DialogDescription>Assess your risk appetite and investment personality</DialogDescription>
                </DialogHeader>
                {step !== 'start' && step !== 'results' && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-muted z-10">
                        <motion.div
                            className="h-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                )}

                <div className="p-6 md:p-8">
                    <AnimatePresence mode="wait">
                        {step === 'start' && (
                            <motion.div
                                key="start"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="text-center space-y-6 py-6"
                            >
                                <div className="mx-auto size-16 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center justify-center mb-2 text-emerald-700 shadow-xs">
                                    <Sparkles className="size-8" />
                                </div>
                                <div className="space-y-2">
                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200 text-xs font-semibold mb-2">60-Second Investor Assessment</Badge><h2 className="text-2xl sm:text-3xl font-bold text-foreground">Discover Your Investor Profile</h2>
                                    <p className="text-muted-foreground">
                                        Discover your investment personality in 60 seconds with our smart assessment.
                                    </p>
                                </div>
                                <Button
                                    variant="shimmer"
                                    size="lg"
                                    onClick={handleStart}
                                    className="w-full gap-2"
                                >
                                    Start Assessment
                                </Button>
                            </motion.div>
                        )}

                        {step === 'questionnaire' && (
                            <motion.div
                                key={`q-${currentQuestion}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-6 pt-4"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2 pb-1">
                                        <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200 text-xs font-semibold">
                                            {currentQuestionData.section}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground font-medium">
                                            Question {currentQuestion + 1} of {questions.length}
                                        </span>
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-bold text-foreground leading-snug">
                                        {currentQuestionData.question}
                                    </h3>
                                </div>

                                <div className="space-y-3">
                                    {currentQuestionData.type === 'select' && (
                                        <Select value={currentAnswer as string} onValueChange={(val) => handleAnswerChange(currentQuestionData.id, val)}>
                                            <SelectTrigger className="h-12 text-lg">
                                                <SelectValue placeholder="Select an option" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {currentQuestionData.options.map(opt => (
                                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}

                                    {currentQuestionData.type === 'radio' && (
                                        <div className="grid gap-3">
                                            {currentQuestionData.options.map(opt => (
                                                <label
                                                    key={opt.value}
                                                    className={`flex items-center p-3.5 sm:p-4 rounded-xl border text-sm sm:text-base cursor-pointer transition-all duration-200 ${currentAnswer === opt.value ? 'border-emerald-600 bg-emerald-50/70 text-foreground ring-1 ring-emerald-600/30 font-medium' : 'border-border/80 bg-muted/30 text-foreground hover:bg-muted/70 hover:border-border'
                                                        }`}
                                                    onClick={() => handleAnswerChange(currentQuestionData.id, opt.value)}
                                                >
                                                    <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center flex-shrink-0 ${currentAnswer === opt.value ? 'border-emerald-600 bg-emerald-600' : 'border-muted-foreground/40 bg-background'
                                                        }`}>
                                                        {currentAnswer === opt.value && <div className="size-2 rounded-full bg-white" />}
                                                    </div>
                                                    <span className="text-lg font-medium">{opt.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}

                                    {currentQuestionData.type === 'checkbox' && (
                                        <div className="grid grid-cols-2 gap-3">
                                            {currentQuestionData.options.map(opt => {
                                                const selected = (currentAnswer as string[])?.includes(opt.value);
                                                return (
                                                    <label
                                                        key={opt.value}
                                                        className={`flex items-center p-3 rounded-xl border text-sm cursor-pointer transition-all duration-200 ${selected ? 'border-emerald-600 bg-emerald-50/70 text-foreground ring-1 ring-emerald-600/30 font-medium' : 'border-border/80 bg-muted/30 text-foreground hover:bg-muted/70 hover:border-border'
                                                            }`}
                                                        onClick={() => {
                                                            const current = (currentAnswer as string[]) || [];
                                                            const next = selected ? current.filter(v => v !== opt.value) : [...current, opt.value];
                                                            handleAnswerChange(currentQuestionData.id, next);
                                                        }}
                                                    >
                                                        <Checkbox checked={selected} className="mr-3" />
                                                        <span className="font-medium">{opt.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between pt-4">
                                    <Button variant="ghost" onClick={handlePrevious} disabled={currentQuestion === 0}>
                                        Back
                                    </Button>
                                    {currentQuestionData.type !== 'radio' && (
                                        <Button variant="shimmer" size="sm" onClick={handleNext} disabled={!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)} className="gap-1.5">
                                            <span>Next</span>
                                            <ArrowRight className="size-4" />
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {step === 'contact' && (
                            <motion.div
                                key="contact"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-6 pt-2"
                            >
                                <div className="text-center">
                                    <h3 className="text-2xl font-bold text-primary">Almost Done!</h3>
                                    <p className="text-muted-foreground">Where should we send your risk report?</p>
                                </div>
                                <form onSubmit={handleContactSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Full Name</Label>
                                        <Input
                                            value={formData.name}
                                            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                                            required
                                            className="h-12 bg-slate-50 dark:bg-slate-800"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email Address</Label>
                                        <Input
                                            type="email"
                                            value={formData.email}
                                            onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                                            required
                                            className="h-12 bg-slate-50 dark:bg-slate-800"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone Number</Label>
                                        <Input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                                            required
                                            className="h-12 bg-slate-50 dark:bg-slate-800"
                                        />
                                    </div>
                                    <p className="text-[11px] text-muted-foreground text-center leading-normal">
                                        Your details are protected under DPDP guidelines and will strictly be used to deliver your risk report and educational materials. No spam, ever.
                                    </p>
                                    <Button variant="shimmer" type="submit" size="lg" disabled={isSubmitting} className="w-full">
                                        {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : 'Get My Risk Profile'}
                                    </Button>
                                </form>
                            </motion.div>
                        )}

                        {step === 'results' && riskResult && (
                            <motion.div
                                key="results"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center space-y-6 py-4"
                            >
                                <div className="mx-auto size-20 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                                    <div className="relative">
                                        <CheckCircle className="w-12 h-12 text-green-600" />
                                        <motion.div
                                            className="absolute inset-0 rounded-full border-4 border-green-500"
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1.5, opacity: 0 }}
                                            transition={{ repeat: Infinity, duration: 2 }}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground">You are a {riskResult.category} Investor</h2>
                                    <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">{riskResult.score}/40 Risk Score</div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl text-left border">
                                    <p className="text-muted-foreground leading-relaxed mb-4">{riskResult.explanation}</p>
                                    <p className="font-medium text-primary">{riskResult.profile}</p>
                                </div>

                                <Button
                                    variant="shimmer"
                                    size="lg"
                                    className="w-full"
                                    onClick={() => {
                                        window.open(`https://wa.me/919769584066?text=${encodeURIComponent(`Hi Hasan, I completed the Risk Assessment on Merchant Wealth. My score is ${riskResult.score}/40 (${riskResult.category} Investor). I'd like to understand suitable mutual fund asset allocation frameworks.`)}`, '_blank');
                                        onOpenChange(false);
                                    }}
                                >
                                    Discuss Result on WhatsApp
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default RiskAssessmentModal;
