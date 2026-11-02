import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { useRouter } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { Target, TrendingUp, FileText, AlertCircle, Download, RefreshCw, ShieldCheck, Wallet, ArrowUpRight, Calendar, ArrowRight, BookOpen, Plus } from "lucide-react";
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

interface RecentBlog {
  id: string;
  title: string;
  slug: string;
  thumbnail_url?: string | null;
  short_description?: string | null;
  published_at?: string | null;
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
  const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);
  const hasLoadedRef = useRef(false);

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
  const loadDashboardData = useCallback(async (isSilent = false) => {
    if (!user) return;

    try {
      if (!isSilent && !hasLoadedRef.current) {
        setDashboardLoading(true);
      }

      // Auto-sync any pending risk assessment taken before authentication
      if (typeof window !== 'undefined') {
        const pendingRisk = localStorage.getItem('pending_risk_assessment');
        if (pendingRisk) {
          try {
            const parsed = JSON.parse(pendingRisk);
            await supabase.from('risk_assessments').insert({
              ...parsed,
              user_id: user.id
            });
            localStorage.removeItem('pending_risk_assessment');
          } catch (e) {
            console.error('Error auto-syncing pending risk assessment:', e);
          }
        }
      }
      const [goalsRes, recsRes, reviewsRes, riskRes, blogsRes] = await Promise.allSettled([
        supabase
          .from('client_goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('client_recommendations')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('priority', { ascending: true }),
        supabase
          .from('yearly_reviews')
          .select('*')
          .eq('user_id', user.id)
          .order('review_year', { ascending: false }),
        supabase
          .from('risk_assessments')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('blogs')
          .select('id, title, slug, thumbnail_url, short_description, published_at')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
          .limit(3)
      ]);

      if (goalsRes.status === 'fulfilled' && goalsRes.value.data) {
        setGoals(goalsRes.value.data);
      }
      if (recsRes.status === 'fulfilled' && recsRes.value.data) {
        setRecommendations(recsRes.value.data);
      }
      if (reviewsRes.status === 'fulfilled' && reviewsRes.value.data) {
        setReviews(reviewsRes.value.data);
      }
      if (riskRes.status === 'fulfilled' && riskRes.value.data) {
        setRiskProfile(riskRes.value.data);
      }
      if (blogsRes.status === 'fulfilled' && blogsRes.value.data) {
        setRecentBlogs(blogsRes.value.data);
      }

      hasLoadedRef.current = true;
    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setDashboardLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [loadDashboardData, user]);

  // Silent background sync when window gains focus without flipping screen to loading state
  useEffect(() => {
    const onFocus = () => {
      if (user && hasLoadedRef.current) {
        loadDashboardData(true);
      }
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
    <div className="flex-1 flex flex-col w-full">
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/dashboard">
                  Merchant Wealth
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard Overview</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      {loading || dashboardLoading ? (
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <DashboardSkeleton />
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">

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
          <div className="grid auto-rows-min gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none">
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

            <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none">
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

            <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none">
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

            <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none">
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
              <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between"><div>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Target className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    Financial Goals
                  </CardTitle>
                  <CardDescription>
                    Track your progress towards your life's milestones
                  </CardDescription>
                  </div>
                  <Link href="/dashboard/goals">
                    <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5 h-8 border-border/80 hover:border-emerald-500/40">
                      Manage Goals
                      <ArrowRight className="size-3" />
                    </Button>
                  </Link>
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

            </div>

            {/* Right Column (Sidebar Widgets) */}
            <div className="space-y-6">

              {/* Risk Profile Widget */}
              <Card className="rounded-xl bg-muted/50 border border-border/40 shadow-none">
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
                        className="w-full"
                        onClick={() => setIsRiskModalOpen(true)}
                      >
                        Start Assessment <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>


            </div>
          </div>

          {/* Recent Market Insights & Blog Section */}
          <div className="pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <BookOpen className="size-5 text-emerald-600 dark:text-emerald-400" />
                  Recent Market Insights & Knowledge Hub
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Educational guides, category analyses, and disciplined wealth frameworks curated by Hasan Merchant.
                </p>
              </div>
              <Link href="/blog">
                <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                  View All Articles
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </div>

            {recentBlogs.length === 0 ? (
              <div className="p-8 text-center border border-border/60 rounded-2xl bg-card">
                <p className="text-sm text-muted-foreground">No recent articles loaded.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {recentBlogs.map((blog) => (
                  <Link
                    key={blog.id}
                    href={`/blog/${blog.slug}`}
                    className="group block"
                  >
                    <Card className="h-full border border-border/70 hover:border-emerald-500/40 bg-card hover:bg-muted/20 transition-all duration-300 rounded-2xl overflow-hidden flex flex-col shadow-xs hover:shadow-md">
                      <div className="relative aspect-video w-full overflow-hidden bg-muted/60">
                        {blog.thumbnail_url ? (
                          <Image
                            src={blog.thumbnail_url}
                            alt={blog.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-emerald-500/10 text-emerald-600">
                            <BookOpen className="size-8 opacity-40" />
                          </div>
                        )}
                        {blog.published_at && (
                          <div className="absolute top-2.5 right-2.5">
                            <Badge variant="secondary" className="text-[10px] bg-background/90 backdrop-blur-md border border-border/50 text-foreground py-0.5 px-2">
                              {format(new Date(blog.published_at), "MMM d, yyyy")}
                            </Badge>
                          </div>
                        )}
                      </div>

                      <CardContent className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-semibold text-base text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                            {blog.title}
                          </h3>
                          {blog.short_description && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-2 leading-relaxed">
                              {blog.short_description}
                            </p>
                          )}
                        </div>

                        <div className="pt-4 mt-4 border-t border-border/40 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                          <span>Read Complete Article</span>
                          <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Risk Assessment Modal */}
      <Dialog open={isRiskModalOpen} onOpenChange={setIsRiskModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 border border-border/80 shadow-2xl bg-card sm:rounded-3xl">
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