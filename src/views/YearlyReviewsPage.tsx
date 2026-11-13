"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  FileText, 
  Calendar, 
  Download, 
  Clock, 
  ShieldCheck, 
  RefreshCw, 
  Sparkles, 
  TrendingUp, 
  PieChart, 
  CheckCircle2, 
  ExternalLink,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  Loader2,
  BookOpen
} from "lucide-react";
import { cn } from "@/lib/utils";

interface YearlyReview {
  id: string;
  review_year: number;
  review_title: string;
  review_content: string;
  pdf_url: string | null;
  created_at: string;
  updated_at: string;
}

const AUDIT_PILLARS = [
  {
    icon: PieChart,
    title: "Asset Allocation Alignment",
    description: "Evaluates equity, debt, and cash tilt against your verified risk category to prevent unintended market exposure.",
  },
  {
    icon: TrendingUp,
    title: "Scheme Alpha vs Benchmarks",
    description: "Compares your fund managers' rolling returns against corresponding Nifty indices across market cycles.",
  },
  {
    icon: ShieldCheck,
    title: "Portfolio Overlap & TER Audit",
    description: "Identifies duplicate stock holdings across funds to eliminate redundant fees and streamline your folio.",
  },
  {
    icon: Sparkles,
    title: "Tax-Harvesting & ELSS Status",
    description: "Reviews ₹1.25L annual LTCG tax-free exemption limits and optimizes Section 80C mutual fund allocations.",
  },
];

export default function YearlyReviewsPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [reviews, setReviews] = useState<YearlyReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  const fetchReviews = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("reviews" as any)
        .select("*")
        .eq("user_id", user.id)
        .order("review_year", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error: any) {
      console.error("Error fetching yearly reviews:", error);
      toast({
        title: "Could not fetch reviews",
        description: error?.message || "Please check your connection.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user, fetchReviews]);

  const currentYear = new Date().getFullYear();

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
              <BreadcrumbPage>Annual Portfolio Reviews</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {/* Banner Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground font-poppins">
                Annual Reviews & Audits
              </h1>
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                AMFI Compliance
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Periodic health checks, asset rebalancing audits, and tax-loss harvesting evaluations conducted with{" "}
              <span className="font-semibold text-foreground">Hasan Merchant (ARN-347114)</span>.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchReviews}
              disabled={isLoading}
              className="rounded-xl border-border/80 gap-1.5 h-10 text-xs"
            >
              <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
              Refresh
            </Button>

            <a
              href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20would%20like%20to%20schedule%20an%20Annual%20Portfolio%20Review%20for%20my%20mutual%20fund%20investments."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="shimmer"
                size="sm"
                className="rounded-xl gap-1.5 h-10 text-xs font-semibold shadow-sm"
              >
                <Calendar className="size-4" />
                Schedule Annual Review
              </Button>
            </a>
          </div>
        </div>

        {/* Audit Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AUDIT_PILLARS.map((pillar, idx) => (
            <Card key={idx} className="border border-border/60 bg-card rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="size-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <pillar.icon className="size-5" />
                </div>
                <h3 className="font-semibold text-sm text-foreground">{pillar.title}</h3>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Next Scheduled Review Status Card */}
        <Card className="border border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-500/5 rounded-3xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                  Scheduled Cadence
                </Badge>
                <span className="text-xs text-muted-foreground">Standard 12-Month Review Cycle</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-poppins text-foreground">
                Next Upcoming Portfolio Review: <span className="text-emerald-600 dark:text-emerald-400">December {currentYear}</span>
              </h2>
              <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                We review your portfolio systematically each December to adjust for capital gains, market rebalancing, and changing personal goals. Have you recently experienced a career change, bonus, or new life goal?
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row gap-3">
              <a
                href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20have%20an%20urgent%20question%20regarding%20my%20portfolio%20rebalancing."
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="default" className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-11 px-5 font-semibold gap-2 shadow-md">
                  <MessageSquare className="size-4" />
                  Request Mid-Year Check
                </Button>
              </a>
            </div>
          </div>
        </Card>

        {/* Published Reviews Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <FileText className="size-4.5 text-emerald-600 dark:text-emerald-400" />
              Published Annual Review Reports ({reviews.length})
            </h2>
            <span className="text-xs text-muted-foreground">Certified documentation</span>
          </div>

          {isLoading ? (
            <div className="p-16 text-center border border-border/60 rounded-3xl bg-card">
              <Loader2 className="size-8 animate-spin text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Loading annual reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            /* Empty State */
            <div className="border border-dashed border-border rounded-3xl p-8 sm:p-12 text-center bg-muted/10 space-y-5">
              <div className="size-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
                <FileText className="size-7" />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-lg font-bold text-foreground">No Published Reports Yet</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your formal annual audit reports and signed performance summaries will appear here after your first review session with Hasan Merchant.
                </p>
              </div>

              <div className="pt-2">
                <a
                  href="https://wa.me/919769584066?text=Hi%20Hasan%2C%20I%20would%20like%20to%20conduct%20my%20portfolio%20health%20check."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5 h-10 border-border/80 hover:border-emerald-500/40">
                    Connect on WhatsApp with Hasan
                    <ExternalLink className="size-3.5" />
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((review) => (
                <Card
                  key={review.id}
                  className="border border-border/70 hover:border-emerald-500/40 bg-card rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
                >
                  <CardHeader className="p-5 pb-3">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                        {review.review_year} Annual Audit
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="size-3" />
                        {new Date(review.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <CardTitle className="text-lg font-bold text-foreground leading-snug">
                      {review.review_title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 pt-0">
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {review.review_content}
                    </p>
                  </CardContent>

                  <CardFooter className="p-4 pt-3 border-t border-border/50 bg-muted/20 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="size-4" />
                      <span>AMFI Certified Review</span>
                    </div>

                    {review.pdf_url ? (
                      <a
                        href={review.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg text-xs gap-1.5 border-border/80 hover:border-emerald-500/40"
                        >
                          <Download className="size-3.5" />
                          Download Audit PDF
                        </Button>
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">Digital Summary</span>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Client Annual Checklist */}
        <Card className="border border-border/60 bg-card rounded-2xl p-6 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <ShieldCheck className="size-4.5 text-emerald-600 dark:text-emerald-400" />
                  Annual Mutual Fund Investor Checklist
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Best practices to ensure smooth compounding and regulatory compliance.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                "Revalidate nominee details across all mutual fund folios",
                "Ensure bank mandate (OTM) has sufficient buffer for upcoming SIPs",
                "Evaluate ₹1.25 Lakh long-term capital gains (LTCG) tax exemptions",
                "Confirm health & term insurance coverage before equity allocation",
                "Review category overlap between large-cap and flexi-cap schemes",
                "Verify email and mobile number updated with CAMS / KFintech",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-muted/30 border border-border/40 text-xs text-foreground">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

