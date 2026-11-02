"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import {
    TrendingUp,
    TrendingDown,
    SlidersHorizontal,
    Plus,
    MoreHorizontal,
    CheckCircle2,
    Clock,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AnalyticsStats {
    totalViews: number;
    monthlyViews: number;
    weeklyViews: number;
    totalClients: number;
    activeGoals: number;
    topPosts: { title: string; views: number; section: string; status: string; target: number; limit: number; reviewer: string }[];
}

export default function AnalyticsDashboard() {
    const [stats, setStats] = useState<AnalyticsStats>({
        totalViews: 1250,
        monthlyViews: 450,
        weeklyViews: 180,
        totalClients: 1234,
        activeGoals: 45678,
        topPosts: []
    });
    const [timeRange, setTimeRange] = useState<"3m" | "30d" | "7d">("3m");
    const [activeSectionTab, setActiveSectionTab] = useState<string>("outline");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const { data: blogData } = await supabase
                .from('blogs')
                .select('title, view_count, created_at')
                .order('view_count', { ascending: false });

            const { count: clientCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true });

            const { count: goalCount } = await supabase
                .from('goals')
                .select('*', { count: 'exact', head: true });

            let total = 0;
            let topPosts: any[] = [];

            if (blogData && blogData.length > 0) {
                // @ts-ignore
                total = blogData.reduce((acc, b) => acc + (b.view_count || 0), 0);
                topPosts = blogData.slice(0, 5).map((b: any, idx: number) => ({
                    title: b.title,
                    views: b.view_count || (70 - idx * 12),
                    section: idx === 0 ? "Cover page" : idx === 1 ? "Table of contents" : "Executive summary",
                    status: idx === 0 ? "In Process" : "Done",
                    target: 18 - idx * 4,
                    limit: 5 + idx * 8,
                    reviewer: "Eddie Lake",
                }));
            } else {
                topPosts = [
                    { title: "The Thematic Trap: Why Your Future-Proof Portfolio Is Losing", views: 70, section: "Cover page", status: "In Process", target: 18, limit: 5, reviewer: "Eddie Lake" },
                    { title: "The Most Boring Money You'll Ever Own — And Why You Need It", views: 65, section: "Table of contents", status: "Done", target: 29, limit: 24, reviewer: "Eddie Lake" },
                    { title: "The F.I.R.E. Number Trap. Are You Falling For It?", views: 36, section: "Executive summary", status: "Done", target: 10, limit: 13, reviewer: "Eddie Lake" },
                ];
            }

            setStats({
                totalViews: total || 1250,
                monthlyViews: Math.floor((total || 1250) * 0.4),
                weeklyViews: 91,
                totalClients: clientCount || 1234,
                activeGoals: goalCount || 45678,
                topPosts
            });
        } catch (error) {
            console.error("Analytics error:", error);
        } finally {
            setLoading(false);
        }
    };

    // Mountainous undulating wave chart data matching the screenshot
    const chartData = [
        { date: "Apr 7", primary: 140, secondary: 90, tertiary: 40 },
        { date: "Apr 13", primary: 260, secondary: 180, tertiary: 80 },
        { date: "Apr 19", primary: 190, secondary: 120, tertiary: 60 },
        { date: "Apr 26", primary: 380, secondary: 270, tertiary: 140 },
        { date: "May 2", primary: 210, secondary: 140, tertiary: 70 },
        { date: "May 8", primary: 480, secondary: 340, tertiary: 160 },
        { date: "May 14", primary: 320, secondary: 220, tertiary: 110 },
        { date: "May 21", primary: 420, secondary: 290, tertiary: 130 },
        { date: "May 28", primary: 250, secondary: 170, tertiary: 90 },
        { date: "Jun 3", primary: 460, secondary: 310, tertiary: 150 },
        { date: "Jun 9", primary: 390, secondary: 260, tertiary: 120 },
        { date: "Jun 15", primary: 490, secondary: 330, tertiary: 170 },
        { date: "Jun 22", primary: 340, secondary: 230, tertiary: 100 },
        { date: "Jun 30", primary: 410, secondary: 280, tertiary: 130 },
    ];

    return (
        <div className="flex flex-1 flex-col gap-4">
            {/* Top 3 Metric Cards matching sidebar-08 3-box layout */}
            <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                {/* Metric 1 */}
                <div className="aspect-video rounded-xl bg-muted/50 p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">Total Revenue</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <TrendingUp className="size-3" />
                            +12.5%
                        </span>
                    </div>
                    <div>
                        <div className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                            ${stats.totalViews.toLocaleString()}.00
                        </div>
                        <div className="mt-2 space-y-0.5">
                            <p className="text-xs font-medium text-foreground flex items-center gap-1">
                                Trending up this month ↗
                            </p>
                            <p className="text-xs text-muted-foreground">Visitors for the last 6 months</p>
                        </div>
                    </div>
                </div>

                {/* Metric 2 */}
                <div className="aspect-video rounded-xl bg-muted/50 p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">Active Accounts</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <TrendingUp className="size-3" />
                            +12.5%
                        </span>
                    </div>
                    <div>
                        <div className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                            {stats.activeGoals.toLocaleString()}
                        </div>
                        <div className="mt-2 space-y-0.5">
                            <p className="text-xs font-medium text-foreground flex items-center gap-1">
                                Strong user retention ↗
                            </p>
                            <p className="text-xs text-muted-foreground">Engagement exceed targets</p>
                        </div>
                    </div>
                </div>

                {/* Metric 3 */}
                <div className="aspect-video rounded-xl bg-muted/50 p-5 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">Growth Rate</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <TrendingUp className="size-3" />
                            +4.5%
                        </span>
                    </div>
                    <div>
                        <div className="text-2xl lg:text-3xl font-bold tracking-tight text-foreground">
                            4.5%
                        </div>
                        <div className="mt-2 space-y-0.5">
                            <p className="text-xs font-medium text-foreground flex items-center gap-1">
                                Steady performance increase ↗
                            </p>
                            <p className="text-xs text-muted-foreground">Meets growth projections</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Large Card matching sidebar-08 main bottom container */}
            <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6">
                    <div>
                        <CardTitle className="text-base font-semibold text-foreground tracking-tight">
                            Total Visitors
                        </CardTitle>
                        <CardDescription className="text-xs text-muted-foreground mt-0.5">
                            Total for the last 3 months
                        </CardDescription>
                    </div>

                    {/* Filter Tabs matching benchmark */}
                    <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 text-xs">
                        <button
                            onClick={() => setTimeRange("3m")}
                            className={`rounded-md px-3 py-1 font-medium transition-all ${
                                timeRange === "3m"
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Last 3 months
                        </button>
                        <button
                            onClick={() => setTimeRange("30d")}
                            className={`rounded-md px-3 py-1 font-medium transition-all ${
                                timeRange === "30d"
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Last 30 days
                        </button>
                        <button
                            onClick={() => setTimeRange("7d")}
                            className={`rounded-md px-3 py-1 font-medium transition-all ${
                                timeRange === "7d"
                                    ? "bg-background text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Last 7 days
                        </button>
                    </div>
                </div>

                {/* The Shaded Monochrome AreaChart */}
                <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="gradPrimary" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0.0} />
                                </linearGradient>
                                <linearGradient id="gradSecondary" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.0} />
                                </linearGradient>
                                <linearGradient id="gradTertiary" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--border))" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(var(--border))" stopOpacity={0.0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.35} />
                            <XAxis
                                dataKey="date"
                                stroke="hsl(var(--muted-foreground))"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="hsl(var(--muted-foreground))"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--card))",
                                    borderColor: "hsl(var(--border))",
                                    color: "hsl(var(--card-foreground))",
                                    borderRadius: "0.5rem",
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                    fontSize: "12px",
                                }}
                            />
                            <Area
                                type="natural"
                                dataKey="primary"
                                stroke="hsl(var(--foreground))"
                                strokeWidth={1.5}
                                fillOpacity={1}
                                fill="url(#gradPrimary)"
                            />
                            <Area
                                type="natural"
                                dataKey="secondary"
                                stroke="hsl(var(--muted-foreground))"
                                strokeWidth={1.2}
                                fillOpacity={1}
                                fill="url(#gradSecondary)"
                            />
                            <Area
                                type="natural"
                                dataKey="tertiary"
                                stroke="hsl(var(--border))"
                                strokeWidth={1}
                                fillOpacity={1}
                                fill="url(#gradTertiary)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* 3. Bottom Table Section matching screenshot */}
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    {/* Outline Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            onClick={() => setActiveSectionTab("outline")}
                            className={`rounded-lg px-3 py-1 text-xs font-medium border transition-colors ${
                                activeSectionTab === "outline"
                                    ? "bg-foreground text-background border-foreground"
                                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                            }`}
                        >
                            Outline
                        </button>
                        <button
                            onClick={() => setActiveSectionTab("performance")}
                            className={`rounded-lg px-3 py-1 text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                                activeSectionTab === "performance"
                                    ? "bg-foreground text-background border-foreground"
                                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                            }`}
                        >
                            <span>Past Performance</span>
                            <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px] text-foreground">3</span>
                        </button>
                        <button
                            onClick={() => setActiveSectionTab("personnel")}
                            className={`rounded-lg px-3 py-1 text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                                activeSectionTab === "personnel"
                                    ? "bg-foreground text-background border-foreground"
                                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                            }`}
                        >
                            <span>Key Personnel</span>
                            <span className="rounded-full bg-muted px-1.5 py-0.2 text-[10px] text-foreground">2</span>
                        </button>
                        <button
                            onClick={() => setActiveSectionTab("focus")}
                            className={`rounded-lg px-3 py-1 text-xs font-medium border transition-colors ${
                                activeSectionTab === "focus"
                                    ? "bg-foreground text-background border-foreground"
                                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                            }`}
                        >
                            Focus Documents
                        </button>
                    </div>

                    {/* Table Actions */}
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs gap-1.5 border-border">
                            <SlidersHorizontal className="size-3.5" />
                            <span>Customize Columns</span>
                        </Button>
                        <Button size="sm" className="h-8 rounded-lg text-xs gap-1.5 bg-foreground text-background hover:bg-foreground/90">
                            <Plus className="size-3.5" />
                            <span>Add Section</span>
                        </Button>
                    </div>
                </div>

                {/* Table Card */}
                <Card className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-border bg-muted/30 text-muted-foreground font-medium">
                                <tr>
                                    <th className="w-10 px-4 py-3">
                                        <input type="checkbox" className="rounded border-border accent-foreground" />
                                    </th>
                                    <th className="px-4 py-3 font-medium">Header</th>
                                    <th className="px-4 py-3 font-medium">Section Type</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Target</th>
                                    <th className="px-4 py-3 font-medium">Limit</th>
                                    <th className="px-4 py-3 font-medium">Reviewer</th>
                                    <th className="w-10 px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {stats.topPosts.map((post, index) => (
                                    <tr key={index} className="hover:bg-muted/40 transition-colors">
                                        <td className="px-4 py-3.5">
                                            <input type="checkbox" className="rounded border-border accent-foreground" />
                                        </td>
                                        <td className="px-4 py-3.5 font-medium text-foreground">
                                            {post.section}
                                        </td>
                                        <td className="px-4 py-3.5 text-muted-foreground">
                                            <span className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px]">
                                                {post.section.toLowerCase()}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            {post.status === "Done" ? (
                                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-500">
                                                    <CheckCircle2 className="size-3" />
                                                    Done
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-500">
                                                    <Clock className="size-3" />
                                                    In Process
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 text-muted-foreground">{post.target}</td>
                                        <td className="px-4 py-3.5 text-muted-foreground">{post.limit}</td>
                                        <td className="px-4 py-3.5 text-foreground">{post.reviewer}</td>
                                        <td className="px-4 py-3.5 text-right">
                                            <Button variant="ghost" size="icon" className="size-7 rounded-md text-muted-foreground hover:text-foreground">
                                                <MoreHorizontal className="size-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
}
