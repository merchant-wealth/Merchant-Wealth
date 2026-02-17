import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { useRouter } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Target, TrendingUp, FileText, AlertCircle, Download, RefreshCw, ShieldCheck, Wallet, ArrowUpRight, Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import RiskAssessment from "@/views/RiskAssessment";

interface Goal {
  id: string;
  goal_name: string;
  target_amount: number;
  target_year: number;
  current_corpus: number;
}

interface Recommendation {
  id: string;
  recommendation_text: string;
  recommendation_type: string;
  priority: number;
  created_at: string;
}

interface YearlyReview {
  id: string;
  review_year: number;
  review_title: string;
  review_content: string;
  pdf_url: string | null;
  created_at: string;
}

interface RiskAssessment {
  id: string;
  name: string;
  risk_category: string;
  risk_score: number;
  created_at: string;
}

export default function ClientDashboard() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [reviews, setReviews] = useState<YearlyReview[]>([]);
  const [riskProfile, setRiskProfile] = useState<RiskAssessment | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);

  // Hook 1: Redirect
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/auth");
      } else if (user.user_metadata?.is_2fa_enabled && sessionStorage.getItem("2fa_verified") !== "true") {
        router.push("/auth");
      }
    }
  }, [user, loading, router]);

  // Hook 2: Load Data
  const loadDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      setDashboardLoading(true);

      // Execute all fetches in parallel
      const [
        { data: goalsData, error: goalsError },
        { data: recommendationsData, error: recommendationsError },
        { data: reviewsData, error: reviewsError },
        { data: riskData, error: riskError }
      ] = await Promise.all([
        // Load goals
        supabase
          .from('client_goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),

        // Load recommendations
        supabase
          .from('client_recommendations')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('priority', { ascending: true }),

        // Load yearly reviews
        supabase
          .from('yearly_reviews')
          .select('*')
          .eq('user_id', user.id)
          .order('review_year', { ascending: false }),

        // Load latest risk assessment - ensuring fresh data
        supabase
          .from('risk_assessments')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      ]);

      if (goalsError) throw goalsError;
      setGoals(goalsData || []);

      if (recommendationsError) throw recommendationsError;
      setRecommendations(recommendationsData || []);

      if (reviewsError) throw reviewsError;
      setReviews(reviewsData || []);

      if (riskError && riskError.code !== 'PGRST116') throw riskError;
      setRiskProfile(riskData);

    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
      toast({
        variant: "destructive",
        title: "Error loading dashboard",
        description: error.message || "Failed to load data"
      });
    } finally {
      setDashboardLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [loadDashboardData, user]);

  // Force refresh when window gains focus to ensure sync
  useEffect(() => {
    const onFocus = () => {
      if (user) loadDashboardData();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadDashboardData, user]);


  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getRiskColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'conservative': return 'text-green-700 bg-green-50 border-green-200';
      case 'moderate': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
      case 'aggressive': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getRiskGradient = (score: number) => {
    if (score < 40) return "from-emerald-500 to-emerald-600";
    if (score < 70) return "from-amber-500 to-amber-600";
    return "from-rose-500 to-rose-600";
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'portfolio': return <Wallet className="h-5 w-5 text-primary" />;
      case 'goal': return <Target className="h-5 w-5 text-secondary" />;
      default: return <AlertCircle className="h-5 w-5 text-destructive" />;
    }
  };


  if (!user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-card px-6 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/dashboard" className="text-muted-foreground hover:text-primary transition-colors">
                  Merchant Wealth
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-primary">Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-sm text-muted-foreground hidden sm:inline-block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </header>

      {loading || dashboardLoading ? (
        <div className="p-6">
          <DashboardSkeleton />
        </div>
      ) : (
        <main className="flex-1 p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-primary">
                Welcome back, {user.user_metadata?.full_name?.split(' ')[0] || 'Client'}
              </h1>
              <p className="text-muted-foreground mt-1">
                Here's an overview of your financial health and progress.
              </p>
            </div>
            <Button
              onClick={() => loadDashboardData()}
              variant="outline"
              size="sm"
              className="gap-2 hidden md:flex"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Data
            </Button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="shadow-sm hover:shadow-md transition-shadow border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Portfolio
                </CardTitle>
                <Wallet className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">₹{goals.reduce((acc, goal) => acc + goal.current_corpus, 0).toLocaleString('en-IN')}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across {goals.length} tracked goals
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm hover:shadow-md transition-shadow border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Risk Assessment
                </CardTitle>
                <ShieldCheck className="h-4 w-4 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {riskProfile ? riskProfile.risk_score : "N/A"}/40
                </div>
                {riskProfile ? (
                  <div className={cn("text-xs font-medium px-2 py-0.5 rounded-full inline-block mt-1", getRiskColor(riskProfile.risk_category))}>
                    {riskProfile.risk_category} Level
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground mt-1">Assessment pending</p>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm hover:shadow-md transition-shadow border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Goals
                </CardTitle>
                <Target className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{goals.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Financial objectives set
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-sm hover:shadow-md transition-shadow border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Next Review
                </CardTitle>
                <Calendar className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">Dec 2026</div> {/* Hardcoded for now, could be dynamic */}
                <p className="text-xs text-muted-foreground mt-1">
                  Scheduled annual review
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column (Main Content) */}
            <div className="lg:col-span-2 space-y-8">

              {/* Financial Goals */}
              <Card className="border-border shadow-sm overflow-hidden">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Target className="h-5 w-5 text-primary" />
                    Financial Goals
                  </CardTitle>
                  <CardDescription>
                    Track your progress towards your life's milestones
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {goals.length === 0 ? (
                    <div className="text-center py-12 bg-muted/50 rounded-lg border border-dashed border-border">
                      <Target className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-foreground">No Goals Set Yet</h3>
                      <p className="text-muted-foreground text-sm mt-1 max-w-sm mx-auto">
                        Setting clear financial goals is the first step to wealth creation. Contact your advisor to get started.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-6">
                      {goals.map((goal) => {
                        const progress = calculateProgress(goal.current_corpus, goal.target_amount);
                        return (
                          <div key={goal.id} className="group p-4 rounded-xl border border-border bg-card hover:border-secondary/30 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                                  {goal.goal_name}
                                </h3>
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                  <Calendar className="h-3 w-3" /> Target: {goal.target_year}
                                </p>
                              </div>
                              <Badge variant="secondary" className="bg-secondary/10 text-secondary hover:bg-secondary/20">
                                {progress.toFixed(0)}%
                              </Badge>
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between text-sm font-medium">
                                <span className="text-muted-foreground">Current: ₹{goal.current_corpus.toLocaleString('en-IN')}</span>
                                <span className="text-foreground">Target: ₹{goal.target_amount.toLocaleString('en-IN')}</span>
                              </div>
                              <Progress value={progress} className="h-2.5 bg-muted" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <TrendingUp className="h-5 w-5 text-secondary" />
                    Advisor Recommendations
                  </CardTitle>
                  <CardDescription>
                    Personalized actions to optimize your portfolio
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recommendations.length === 0 ? (
                    <div className="text-center py-10 bg-muted/50 rounded-lg border border-dashed border-border">
                      <p className="text-muted-foreground">No active recommendations at this time.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {recommendations.map((rec) => (
                        <div key={rec.id} className="flex items-start gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors">
                          <div className="p-2 rounded-full bg-muted mt-1">
                            {getRecommendationIcon(rec.recommendation_type)}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-foreground">
                                {rec.recommendation_type.charAt(0).toUpperCase() + rec.recommendation_type.slice(1)} Action
                              </p>
                              <Badge variant={rec.priority === 1 ? "default" : "secondary"} className="text-[10px] px-2 py-0 h-5">
                                {rec.priority === 1 ? "High Priority" : "Normal"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {rec.recommendation_text}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column (Sidebar Widgets) */}
            <div className="space-y-6">

              {/* Risk Profile Widget */}
              <Card className="border-border shadow-sm bg-gradient-to-br from-card to-background">
                <CardHeader>
                  <CardTitle className="text-lg">Risk Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  {riskProfile ? (
                    <div className="flex flex-col items-center py-2 sm:py-4">
                      <div className="relative w-28 h-28 sm:w-40 sm:h-40 flex items-center justify-center mb-4 sm:mb-6">
                        {/* CSS-based Gauge/Circle */}
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          {/* Background Circle */}
                          <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.8"
                            className="text-muted-foreground/20"
                          />
                          {/* Progress Circle */}
                          <path
                            strokeDasharray={`${(riskProfile.risk_score / 40) * 100}, 100`}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#38B291"
                            strokeWidth="3.8"
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-2xl sm:text-3xl font-bold text-foreground">{riskProfile.risk_score}</span>
                          <span className="text-xs text-muted-foreground font-medium">/ 40</span>
                        </div>
                      </div>

                      <div className="text-center w-full space-y-4">
                        <div className={cn("inline-flex items-center justify-center px-4 py-1.5 rounded-full text-sm font-medium border", getRiskColor(riskProfile.risk_category))}>
                          {riskProfile.risk_category} Investor
                        </div>
                        <Button
                          variant="outline"
                          className="w-full border-border hover:bg-card hover:border-secondary/30"
                          onClick={() => setIsRiskModalOpen(true)}
                        >
                          <RefreshCw className="h-4 w-4 mr-2 text-muted-foreground" />
                          Retake Assessment
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShieldCheck className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground mb-4">
                        Complete your risk assessment to get a comprehensive investment strategy.
                      </p>
                      <Button
                        className="w-full bg-secondary hover:bg-secondary-light text-secondary-foreground"
                        onClick={() => setIsRiskModalOpen(true)}
                      >
                        Start Assessment <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Yearly Reviews Widget */}
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    <span>Documents</span>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviews.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No documents available.</p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.slice(0, 3).map((review) => (
                        <div key={review.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="p-2 bg-card rounded border border-border flex-shrink-0">
                              <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate pr-2">{review.review_title}</p>
                              <p className="text-xs text-muted-foreground">{review.review_year} Review</p>
                            </div>
                          </div>
                          {review.pdf_url && (
                            <a href={review.pdf_url} target="_blank" rel="noopener noreferrer" className="p-2 text-muted-foreground hover:text-primary transition-colors">
                              <Download className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      ))}
                      {reviews.length > 3 && (
                        <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground hover:text-primary mt-2">
                          View All Documents
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

            </div>
          </div>
        </main>
      )}

      {/* Risk Assessment Modal */}
      <Dialog open={isRiskModalOpen} onOpenChange={setIsRiskModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0">
          <DialogTitle className="sr-only">Risk Assessment</DialogTitle>
          <RiskAssessment
            onComplete={() => {
              loadDashboardData();
            }}
            closeModal={() => {
              loadDashboardData();
              setIsRiskModalOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}