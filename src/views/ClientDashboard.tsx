import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { useRouter } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Target, TrendingUp, FileText, AlertCircle, Download, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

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

  // Hook 1: Redirect
  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  // Hook 2: Load Data
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setDashboardLoading(true);

      // Load goals
      const { data: goalsData, error: goalsError } = await supabase
        .from('client_goals')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (goalsError) throw goalsError;
      setGoals(goalsData || []);

      // Load recommendations
      const { data: recommendationsData, error: recommendationsError } = await supabase
        .from('client_recommendations')
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_active', true)
        .order('priority', { ascending: true });

      if (recommendationsError) throw recommendationsError;
      setRecommendations(recommendationsData || []);

      // Load yearly reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('yearly_reviews')
        .select('*')
        .eq('user_id', user?.id)
        .order('review_year', { ascending: false });

      if (reviewsError) throw reviewsError;
      setReviews(reviewsData || []);

      // Load latest risk assessment
      const { data: riskData, error: riskError } = await supabase
        .from('risk_assessments')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (riskError && riskError.code !== 'PGRST116') throw riskError;
      setRiskProfile(riskData);

    } catch (error) {
      console.error('Error loading dashboard data:', JSON.stringify(error, null, 2));
    } finally {
      setDashboardLoading(false);
    }
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getRiskColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'conservative': return 'bg-green-500';
      case 'moderate': return 'bg-yellow-500';
      case 'aggressive': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'portfolio': return <TrendingUp className="h-4 w-4" />;
      case 'goal': return <Target className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };


  if (!user) return null;

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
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
                  <BreadcrumbPage>Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        {loading || dashboardLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            {/* Welcome Section */}
            <div className="mt-4">
              <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.user_metadata?.full_name?.split(' ')[0] || 'Client'}!</h1>
              <p className="text-muted-foreground">Here's your financial overview</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Goals Section */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Financial Goals & Progress
                    </CardTitle>
                    <CardDescription>
                      Track your progress towards your financial objectives
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {goals.length === 0 ? (
                      <div className="text-center py-8">
                        <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No goals set yet</p>
                        <p className="text-sm text-muted-foreground">Contact your advisor to set up your financial goals</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {goals.map((goal) => {
                          const progress = calculateProgress(goal.current_corpus, goal.target_amount);
                          return (
                            <div key={goal.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold">{goal.goal_name}</h3>
                                <Badge variant="outline">Target: {goal.target_year}</Badge>
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span>₹{goal.current_corpus.toLocaleString('en-IN')}</span>
                                  <span>₹{goal.target_amount.toLocaleString('en-IN')}</span>
                                </div>
                                <Progress value={progress} className="h-2" />
                                <p className="text-sm text-muted-foreground">
                                  {progress.toFixed(1)}% complete
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Risk Profile Section */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Profile</CardTitle>
                    <CardDescription>Your investment risk assessment</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {riskProfile ? (
                      <div className="space-y-4">
                        <div className="text-center">
                          <div className={`inline-flex items-center px-3 py-1 rounded-full text-white text-sm font-medium ${getRiskColor(riskProfile.risk_category)}`}>
                            {riskProfile.risk_category}
                          </div>
                          <p className="text-2xl font-bold mt-2">{riskProfile.risk_score}/100</p>
                        </div>
                        <div className="text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push('/risk-assessment')}
                            className="w-full mb-2"
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Update Assessment
                          </Button>
                          <p className="text-xs text-muted-foreground">
                            Last updated: {new Date(riskProfile.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground mb-3">No risk profile found</p>
                        <Button
                          size="sm"
                          onClick={() => router.push('/risk-assessment')}
                          className="w-full"
                        >
                          Take Risk Assessment
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
              {/* Recommendations Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Personalized Recommendations
                  </CardTitle>
                  <CardDescription>
                    Tailored advice based on your profile and goals
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recommendations.length === 0 ? (
                    <div className="text-center py-6">
                      <TrendingUp className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No recommendations available</p>
                      <p className="text-sm text-muted-foreground">Your advisor will provide personalized recommendations soon</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recommendations.map((rec) => (
                        <div key={rec.id} className="border rounded-lg p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 mt-1">
                              {getRecommendationIcon(rec.recommendation_type)}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium mb-1">
                                {rec.recommendation_type.charAt(0).toUpperCase() + rec.recommendation_type.slice(1)} Recommendation
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {rec.recommendation_text}
                              </p>
                            </div>
                            <Badge variant={rec.priority === 1 ? "default" : "secondary"}>
                              {rec.priority === 1 ? "High" : rec.priority === 2 ? "Medium" : "Low"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Yearly Reviews Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Yearly Mutual Fund Reviews
                  </CardTitle>
                  <CardDescription>
                    Access your annual portfolio review reports
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {reviews.length === 0 ? (
                    <div className="text-center py-6">
                      <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No reviews available</p>
                      <p className="text-sm text-muted-foreground">Your annual reviews will appear here once available</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-semibold">{review.review_title}</h3>
                              <p className="text-sm text-muted-foreground">Year: {review.review_year}</p>
                            </div>
                            {review.pdf_url && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={review.pdf_url} target="_blank" rel="noopener noreferrer">
                                  <Download className="h-4 w-4 mr-2" />
                                  Download PDF
                                </a>
                              </Button>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {review.review_content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}