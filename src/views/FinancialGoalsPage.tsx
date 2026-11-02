"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { 
  Target, 
  TrendingUp, 
  Plus, 
  Calendar, 
  Clock, 
  Wallet, 
  ShieldCheck, 
  RefreshCw, 
  Sparkles, 
  Pencil, 
  Trash2, 
  ArrowRight, 
  CheckCircle2, 
  Home, 
  GraduationCap, 
  Plane, 
  Car, 
  PiggyBank, 
  Calculator,
  Loader2,
  ExternalLink
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ClientGoal {
  id: string;
  goal_name: string;
  target_amount: number;
  target_year: number;
  current_corpus: number;
  created_at: string;
  updated_at: string;
}

const PRESET_GOALS = [
  { name: "Retirement Corpus", target: 25000000, yearsAhead: 15, icon: PiggyBank },
  { name: "Child Higher Education", target: 5000000, yearsAhead: 10, icon: GraduationCap },
  { name: "Dream Home Down Payment", target: 3500000, yearsAhead: 5, icon: Home },
  { name: "Emergency Contingency Fund", target: 600000, yearsAhead: 2, icon: ShieldCheck },
  { name: "International Family Trip", target: 800000, yearsAhead: 3, icon: Plane },
];

export default function FinancialGoalsPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [goals, setGoals] = useState<ClientGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingGoal, setEditingGoal] = useState<ClientGoal | null>(null);

  // Delete dialog
  const [goalToDelete, setGoalToDelete] = useState<ClientGoal | null>(null);

  // Form State
  const currentYear = new Date().getFullYear();
  const [formName, setFormName] = useState("");
  const [formTargetAmount, setFormTargetAmount] = useState("");
  const [formTargetYear, setFormTargetYear] = useState((currentYear + 5).toString());
  const [formCurrentCorpus, setFormCurrentCorpus] = useState("0");

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("client_goals")
        .select("*")
        .eq("user_id", user.id)
        .order("target_year", { ascending: true });

      if (error) throw error;
      setGoals(data || []);
    } catch (error: any) {
      console.error("Error fetching client goals:", error);
      toast({
        title: "Could not fetch goals",
        description: error?.message || "Please check your network connection.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
      fetchGoals();
    }
  }, [user, fetchGoals]);

  // Aggregate Calculations
  const totalTarget = useMemo(() => goals.reduce((acc, g) => acc + (g.target_amount || 0), 0), [goals]);
  const totalCurrent = useMemo(() => goals.reduce((acc, g) => acc + (g.current_corpus || 0), 0), [goals]);
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0;

  // Monthly SIP Calculation Helper: Compound interest at 12% p.a.
  const calculateRequiredSip = (target: number, current: number, targetYear: number) => {
    const yearsRemaining = Math.max(1, targetYear - currentYear);
    const months = yearsRemaining * 12;
    const r = 0.12 / 12; // 1% per month

    // Future value of existing corpus at 12% p.a.
    const futureValueOfCurrent = current * Math.pow(1 + r, months);
    const shortfall = Math.max(0, target - futureValueOfCurrent);

    if (shortfall <= 0) return 0;

    // SIP formula: PMT = FV * r / ((1+r) * ((1+r)^n - 1))
    const sip = (shortfall * r) / ((1 + r) * (Math.pow(1 + r, months) - 1));
    return Math.round(sip);
  };

  const totalRequiredMonthlySip = useMemo(() => {
    return goals.reduce((acc, g) => {
      return acc + calculateRequiredSip(g.target_amount, g.current_corpus, g.target_year);
    }, 0);
  }, [goals, currentYear]);

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingGoal(null);
    setFormName("");
    setFormTargetAmount("");
    setFormTargetYear((currentYear + 5).toString());
    setFormCurrentCorpus("0");
    setIsDialogOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (goal: ClientGoal) => {
    setEditingGoal(goal);
    setFormName(goal.goal_name);
    setFormTargetAmount(goal.target_amount.toString());
    setFormTargetYear(goal.target_year.toString());
    setFormCurrentCorpus(goal.current_corpus.toString());
    setIsDialogOpen(true);
  };

  // Preset Selection
  const applyPreset = (preset: typeof PRESET_GOALS[0]) => {
    setFormName(preset.name);
    setFormTargetAmount(preset.target.toString());
    setFormTargetYear((currentYear + preset.yearsAhead).toString());
  };

  // Form Submission
  const handleSubmitGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetAmountNum = parseFloat(formTargetAmount.replace(/,/g, ""));
    const currentCorpusNum = parseFloat(formCurrentCorpus.replace(/,/g, "")) || 0;
    const targetYearNum = parseInt(formTargetYear, 10);

    if (!formName.trim() || isNaN(targetAmountNum) || targetAmountNum <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please specify a goal name and valid target amount.",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(targetYearNum) || targetYearNum < currentYear) {
      toast({
        title: "Invalid Target Year",
        description: `Target year cannot be earlier than ${currentYear}.`,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingGoal) {
        // Update
        const { error } = await supabase
          .from("client_goals")
          .update({
            goal_name: formName.trim(),
            target_amount: targetAmountNum,
            target_year: targetYearNum,
            current_corpus: currentCorpusNum,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingGoal.id);

        if (error) throw error;
        toast({ title: "Goal Updated", description: `"${formName}" has been updated.` });
      } else {
        // Insert
        const { error } = await supabase
          .from("client_goals")
          .insert({
            user_id: user.id,
            goal_name: formName.trim(),
            target_amount: targetAmountNum,
            target_year: targetYearNum,
            current_corpus: currentCorpusNum,
          });

        if (error) throw error;
        toast({ title: "Goal Created", description: `"${formName}" added to your wealth roadmap.` });
      }

      setIsDialogOpen(false);
      fetchGoals();
    } catch (error: any) {
      console.error("Error saving goal:", error);
      toast({
        title: "Failed to Save Goal",
        description: error?.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Goal
  const handleDeleteGoal = async () => {
    if (!goalToDelete) return;
    try {
      const { error } = await supabase
        .from("client_goals")
        .delete()
        .eq("id", goalToDelete.id);

      if (error) throw error;
      toast({ title: "Goal Removed", description: `"${goalToDelete.goal_name}" was deleted.` });
      setGoalToDelete(null);
      fetchGoals();
    } catch (error: any) {
      console.error("Error deleting goal:", error);
      toast({
        title: "Delete Failed",
        description: error?.message || "Could not delete this goal.",
        variant: "destructive",
      });
    }
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Header with Breadcrumb */}
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border/40 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">Merchant Wealth</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Financial Goals Hub</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Top Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground font-poppins">
                Financial Goals & Milestones
              </h1>
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                Goal-Based SIP
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Structure, track, and simulate monthly mutual fund SIPs required to fund your life milestones.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchGoals}
              disabled={isLoading}
              className="rounded-xl border-border/80 gap-1.5 h-10 text-xs"
            >
              <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
              Refresh
            </Button>

            <Button
              variant="shimmer"
              size="sm"
              onClick={handleOpenCreate}
              className="rounded-xl gap-1.5 h-10 text-xs font-semibold shadow-sm"
            >
              <Plus className="size-4" />
              Add New Goal
            </Button>
          </div>
        </div>

        {/* Top KPI Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Target Wealth */}
          <Card className="border border-border/60 bg-card rounded-2xl shadow-xs">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Target Corpus</span>
              <div className="size-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Target className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-xl sm:text-2xl font-extrabold text-foreground">{formatINR(totalTarget)}</div>
              <p className="text-xs text-muted-foreground mt-1">Across {goals.length} life milestones</p>
            </CardContent>
          </Card>

          {/* Current Accumulated */}
          <Card className="border border-border/60 bg-card rounded-2xl shadow-xs">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Corpus Accumulated</span>
              <div className="size-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Wallet className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-xl sm:text-2xl font-extrabold text-foreground">{formatINR(totalCurrent)}</div>
              <p className="text-xs text-muted-foreground mt-1">{overallProgress}% of target funded</p>
            </CardContent>
          </Card>

          {/* Progress % */}
          <Card className="border border-border/60 bg-card rounded-2xl shadow-xs">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Overall Progress</span>
              <div className="size-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <TrendingUp className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-2">
              <div className="text-xl sm:text-2xl font-extrabold text-foreground">{overallProgress}%</div>
              <Progress value={overallProgress} className="h-1.5 bg-muted" />
            </CardContent>
          </Card>

          {/* Recommended Total Monthly SIP */}
          <Card className="border border-border/60 bg-gradient-to-br from-card via-card to-emerald-500/5 rounded-2xl shadow-xs">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Estimated Monthly SIP</span>
              <div className="size-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Calculator className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-1">
              <div className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatINR(totalRequiredMonthlySip)}
                <span className="text-xs font-normal text-muted-foreground"> /mo</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">Assumes 12% p.a. equity compounding</p>
            </CardContent>
          </Card>
        </div>

        {/* Goals List / Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Sparkles className="size-4.5 text-emerald-600 dark:text-emerald-400" />
              Your Active Milestones ({goals.length})
            </h2>
            <span className="text-xs text-muted-foreground">Ordered by target deadline</span>
          </div>

          {isLoading ? (
            <div className="p-16 text-center border border-border/60 rounded-3xl bg-card">
              <Loader2 className="size-8 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Loading your goal roadmap...</p>
            </div>
          ) : goals.length === 0 ? (
            /* Empty State with Presets */
            <div className="border border-dashed border-border rounded-3xl p-8 sm:p-12 text-center bg-muted/10 space-y-6">
              <div className="size-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
                <Target className="size-8" />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-bold text-foreground">No Financial Goals Created Yet</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Mapping milestones like retirement, home ownership, and education gives your mutual fund SIPs purpose and discipline.
                </p>
              </div>

              <div className="pt-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Quick Starter Presets
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 max-w-xl mx-auto">
                  {PRESET_GOALS.map((preset) => (
                    <Button
                      key={preset.name}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        applyPreset(preset);
                        setIsDialogOpen(true);
                      }}
                      className="rounded-xl border-border/80 hover:border-emerald-500/40 text-xs gap-1.5 h-9 bg-card"
                    >
                      <preset.icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  variant="shimmer"
                  size="lg"
                  onClick={handleOpenCreate}
                  className="rounded-xl font-semibold gap-2 shadow-sm"
                >
                  <Plus className="size-4" />
                  Create Custom Goal
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {goals.map((goal) => {
                const progress = goal.target_amount > 0 ? Math.min(100, Math.round((goal.current_corpus / goal.target_amount) * 100)) : 0;
                const yearsLeft = Math.max(0, goal.target_year - currentYear);
                const reqSip = calculateRequiredSip(goal.target_amount, goal.current_corpus, goal.target_year);

                return (
                  <Card
                    key={goal.id}
                    className="border border-border/70 hover:border-emerald-500/40 bg-card transition-all duration-300 rounded-2xl shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden"
                  >
                    <CardHeader className="p-5 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Badge variant="outline" className="text-[10px] font-semibold border-border/70 bg-muted/40 text-muted-foreground mb-1.5">
                            Target Year {goal.target_year} ({yearsLeft === 0 ? "Target Year" : `${yearsLeft} yrs to go`})
                          </Badge>
                          <CardTitle className="text-lg font-bold text-foreground leading-snug">
                            {goal.goal_name}
                          </CardTitle>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs font-semibold px-2 py-0.5",
                            progress >= 80
                              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : progress >= 40
                              ? "border-teal-500/40 bg-teal-500/10 text-teal-600 dark:text-teal-400"
                              : "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {progress}% Funded
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="p-5 pt-0 space-y-4">
                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-muted-foreground font-medium">
                          <span>Accumulated: {formatINR(goal.current_corpus)}</span>
                          <span className="text-foreground font-semibold">Target: {formatINR(goal.target_amount)}</span>
                        </div>
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-700",
                              progress >= 80
                                ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                                : progress >= 40
                                ? "bg-gradient-to-r from-teal-500 to-emerald-400"
                                : "bg-gradient-to-r from-amber-500 to-emerald-500"
                            )}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Smart SIP Box */}
                      <div className="bg-muted/40 border border-border/50 rounded-xl p-3 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-muted-foreground block text-[11px]">Recommended Monthly SIP:</span>
                          <span className="font-extrabold text-foreground text-sm">
                            {formatINR(reqSip)} <span className="font-normal text-muted-foreground text-[10px]">/mo</span>
                          </span>
                        </div>
                        <div className="text-right text-[11px] text-muted-foreground">
                          <span>Shortfall:</span>
                          <span className="block font-semibold text-foreground">
                            {formatINR(Math.max(0, goal.target_amount - goal.current_corpus))}
                          </span>
                        </div>
                      </div>
                    </CardContent>

                    <CardFooter className="p-4 pt-3 border-t border-border/50 bg-muted/20 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(goal)}
                          className="h-8 px-2.5 rounded-lg text-xs text-muted-foreground hover:text-foreground"
                        >
                          <Pencil className="size-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setGoalToDelete(goal)}
                          className="h-8 px-2 rounded-lg text-xs text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>

                      <a
                        href={`https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20would%20like%20to%20structure%20a%20monthly%20SIP%20for%20my%20goal%3A%20${encodeURIComponent(goal.goal_name)}%20(Target%3A%20${goal.target_amount}%20by%20${goal.target_year}).`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg text-xs border-border/80 hover:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 gap-1"
                        >
                          Structure SIP
                          <ExternalLink className="size-3" />
                        </Button>
                      </a>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg border border-border/80 shadow-2xl bg-card rounded-3xl p-6 sm:p-8">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold font-poppins text-foreground flex items-center gap-2">
              <Target className="size-5 text-emerald-600 dark:text-emerald-400" />
              {editingGoal ? "Edit Financial Goal" : "Add Financial Milestone"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {editingGoal
                ? "Update your milestone target, corpus accumulated, or deadline year."
                : "Create a disciplined milestone. We'll automatically calculate your monthly SIP allocation."}
            </DialogDescription>
          </DialogHeader>

          {!editingGoal && (
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                Quick Presets:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_GOALS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="text-xs px-2.5 py-1 rounded-lg border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:border-emerald-500/40 transition-colors"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitGoal} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="goal-name" className="text-sm font-medium text-foreground">
                Goal Name <span className="text-emerald-600">*</span>
              </Label>
              <Input
                id="goal-name"
                type="text"
                placeholder="e.g. Retirement Corpus, Child Education"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="rounded-xl h-11 border-border/80 bg-background text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target-amount" className="text-sm font-medium text-foreground">
                  Target Amount (₹) <span className="text-emerald-600">*</span>
                </Label>
                <Input
                  id="target-amount"
                  type="number"
                  placeholder="e.g. 5000000"
                  value={formTargetAmount}
                  onChange={(e) => setFormTargetAmount(e.target.value)}
                  required
                  min="1000"
                  step="1000"
                  className="rounded-xl h-11 border-border/80 bg-background text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="target-year" className="text-sm font-medium text-foreground">
                  Target Year <span className="text-emerald-600">*</span>
                </Label>
                <Input
                  id="target-year"
                  type="number"
                  placeholder="e.g. 2035"
                  value={formTargetYear}
                  onChange={(e) => setFormTargetYear(e.target.value)}
                  required
                  min={currentYear}
                  max={currentYear + 50}
                  className="rounded-xl h-11 border-border/80 bg-background text-foreground"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="current-corpus" className="text-sm font-medium text-foreground">
                Current Corpus Already Accumulated (₹)
              </Label>
              <Input
                id="current-corpus"
                type="number"
                placeholder="0"
                value={formCurrentCorpus}
                onChange={(e) => setFormCurrentCorpus(e.target.value)}
                min="0"
                step="1000"
                className="rounded-xl h-11 border-border/80 bg-background text-foreground"
              />
              <p className="text-[11px] text-muted-foreground">
                Any existing mutual funds or deposits specifically designated for this milestone.
              </p>
            </div>

            <DialogFooter className="pt-4 flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="rounded-xl border-border/80 text-foreground"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="shimmer"
                disabled={isSubmitting}
                className="rounded-xl font-semibold shadow-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : editingGoal ? (
                  "Update Milestone"
                ) : (
                  "Add to Roadmap"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION ALERT DIALOG */}
      <AlertDialog open={!!goalToDelete} onOpenChange={(open) => !open && setGoalToDelete(null)}>
        <AlertDialogContent className="rounded-3xl border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold text-foreground">
              Delete "{goalToDelete?.goal_name}"?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              Are you sure you want to remove this financial milestone? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl border-border/80">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGoal}
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Milestone
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

