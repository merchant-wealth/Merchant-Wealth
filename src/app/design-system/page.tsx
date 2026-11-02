"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Copy,
  Check,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Search,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Mail,
  PieChart as PieChartIcon,
  BarChart3,
  Layers,
  Sparkles,
  Palette,
  Type,
  MousePointerClick,
  Sliders,
  DollarSign,
  Loader2,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";

// Mock Data for Charts (Strictly Navy and Teal/Mint spectrum from Logo)
const portfolioGrowthData = [
  { month: "Jan", portfolio: 1000000, benchmark: 1000000 },
  { month: "Feb", portfolio: 1045000, benchmark: 1020000 },
  { month: "Mar", portfolio: 1080000, benchmark: 1015000 },
  { month: "Apr", portfolio: 1140000, benchmark: 1040000 },
  { month: "May", portfolio: 1195000, benchmark: 1070000 },
  { month: "Jun", portfolio: 1260000, benchmark: 1090000 },
  { month: "Jul", portfolio: 1320000, benchmark: 1120000 },
  { month: "Aug", portfolio: 1390000, benchmark: 1140000 },
  { month: "Sep", portfolio: 1475000, benchmark: 1170000 },
  { month: "Oct", portfolio: 1560000, benchmark: 1210000 },
];

const monthlySIPData = [
  { month: "Nov", amount: 45000 },
  { month: "Dec", amount: 45000 },
  { month: "Jan", amount: 55000 },
  { month: "Feb", amount: 55000 },
  { month: "Mar", amount: 70000 },
  { month: "Apr", amount: 70000 },
  { month: "May", amount: 85000 },
  { month: "Jun", amount: 85000 },
  { month: "Jul", amount: 100000 },
  { month: "Aug", amount: 100000 },
  { month: "Sep", amount: 125000 },
  { month: "Oct", amount: 150000 },
];

const assetAllocationData = [
  { name: "Large Cap Equities", value: 45, color: "hsl(var(--chart-1))" },
  { name: "Mid & Small Cap", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Sovereign Debt", value: 15, color: "hsl(var(--chart-3))" },
  { name: "Strategic Holdings", value: 10, color: "hsl(var(--chart-4))" },
  { name: "Liquid Reserves", value: 5, color: "hsl(var(--chart-5))" },
];

export default function DesignSystemPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [copiedValue, setCopiedValue] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedValue(text);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedValue(null), 2000);
  };

  const isDark = mounted && (resolvedTheme === "dark" || theme === "dark");

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-secondary/20 selection:text-secondary">
      {/* Top Banner / Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-card border border-border flex items-center justify-center p-1.5 shadow-sm">
              <img src="/images/logo.png" alt="Merchant Wealth" className="size-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-base tracking-tight text-foreground">
                  Merchant Wealth
                </span>
                <Badge variant="secondary" className="text-[10px] py-0 px-2 font-mono">
                  Logo Palette Spec
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground hidden sm:block">
                True Logo Colors: Merchant Navy (#001D3D) & Wealth Teal (#38B291)
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link href="/admin">
              <Button variant="ghost" size="sm">
                Admin Panel
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm">
                Live Site
              </Button>
            </Link>
            {mounted && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className="gap-2 border-border/80"
              >
                {isDark ? (
                  <>
                    <Sun className="size-4 text-secondary" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="size-4 text-primary" />
                    <span>Dark Mode</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-12">
        {/* Hero Section with Official Logo Match */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-border/60 pb-8">
          <div className="flex flex-col gap-3 max-w-2xl">
            <div className="inline-flex items-center gap-2">
              <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                <ShieldCheck className="size-3.5" />
                Logo Color Extraction Verified
              </Badge>
              <span className="text-xs text-muted-foreground font-mono">
                Navy #001D3D + Teal #38B291
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight font-heading text-foreground">
              Core Component & Exact Brand Palette
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Every token, button, card, and chart is strictly calibrated to the two official brand
              colors extracted from the Merchant Wealth logo: <strong>Deep Merchant Navy</strong> and <strong>Vibrant Wealth Teal</strong>.
            </p>
          </div>

          {/* Direct Logo Display */}
          <div className="shrink-0 rounded-2xl border-2 border-border/80 bg-card p-6 shadow-md flex flex-col items-center gap-3">
            <div className="size-28 flex items-center justify-center p-2">
              <img src="/images/logo.png" alt="Merchant Wealth Logo" className="size-full object-contain" />
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-foreground">Official Brand Monogram</p>
              <p className="text-[11px] text-muted-foreground font-mono">MW Geometric Split</p>
            </div>
          </div>
        </div>

        {/* 1. COLOR PALETTE */}
        <section id="colors" className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Palette className="size-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight font-heading">
                  1. Brand Color Tokens (Exact Logo Palette)
                </h2>
                <p className="text-sm text-muted-foreground">
                  Extracted directly from the M and W facets. No secondary golds or extraneous colors.
                </p>
              </div>
            </div>
          </div>

          {/* Color Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Merchant Navy */}
            <Card
              className="overflow-hidden border border-border/80 group cursor-pointer hover:shadow-md transition-all"
              onClick={() => copyToClipboard("#001D3D", "Merchant Navy")}
            >
              <div className="h-24 bg-primary flex items-end p-3 text-primary-foreground justify-between">
                <span className="font-semibold text-sm">Merchant Navy</span>
                <span className="text-xs opacity-90 font-mono font-bold">#001D3D</span>
              </div>
              <CardContent className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground">--primary (Navy)</span>
                  <Copy className="size-3.5 text-muted-foreground group-hover:text-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  The deep navy facet of the logo. Primary brand identity and high-emphasis elements.
                </p>
              </CardContent>
            </Card>

            {/* Wealth Teal */}
            <Card
              className="overflow-hidden border border-border/80 group cursor-pointer hover:shadow-md transition-all"
              onClick={() => copyToClipboard("#38B291", "Wealth Teal")}
            >
              <div className="h-24 bg-secondary flex items-end p-3 text-secondary-foreground justify-between">
                <span className="font-semibold text-sm">Wealth Teal / Mint</span>
                <span className="text-xs opacity-95 font-mono font-bold">#38B291</span>
              </div>
              <CardContent className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground">--secondary (Teal)</span>
                  <Copy className="size-3.5 text-muted-foreground group-hover:text-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  The vibrant green facet of the logo. Represents growth, financial vitality, and focus rings.
                </p>
              </CardContent>
            </Card>

            {/* Soft Mint Tint */}
            <Card
              className="overflow-hidden border border-border/80 group cursor-pointer hover:shadow-md transition-all"
              onClick={() => copyToClipboard("#90D3BE", "Soft Mint")}
            >
              <div className="h-24 bg-[hsl(var(--chart-3))] flex items-end p-3 text-[hsl(var(--primary))] justify-between">
                <span className="font-semibold text-sm">Soft Mint / Sage</span>
                <span className="text-xs opacity-90 font-mono font-bold">#90D3BE</span>
              </div>
              <CardContent className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground">--accent (Mint Tint)</span>
                  <Copy className="size-3.5 text-muted-foreground group-hover:text-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  The lighter facet of the logo. Used for soft background tints, hover fills, and secondary badges.
                </p>
              </CardContent>
            </Card>

            {/* Deep Slate / Midnight Navy */}
            <Card
              className="overflow-hidden border border-border/80 group cursor-pointer hover:shadow-md transition-all"
              onClick={() => copyToClipboard("#050C17", "Midnight Navy")}
            >
              <div className="h-24 bg-[hsl(215_50%_8%)] flex items-end p-3 text-white justify-between">
                <span className="font-semibold text-sm">Midnight Navy</span>
                <span className="text-xs opacity-85 font-mono font-bold">#050C17</span>
              </div>
              <CardContent className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground">--background (Dark Mode)</span>
                  <Copy className="size-3.5 text-muted-foreground group-hover:text-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Deep dark mode base keeping pure midnight blue depth from the logo.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart Colors Row - Strictly Logo Navy & Teal Spectrum */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Chart Palette Variables (100% Logo Spectrum: Navy & Teal/Mint)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: "Chart 1 (Navy)", var: "hsl(var(--chart-1))", name: "Deep Navy #001D3D" },
                { label: "Chart 2 (Teal)", var: "hsl(var(--chart-2))", name: "Wealth Teal #38B291" },
                { label: "Chart 3 (Mint)", var: "hsl(var(--chart-3))", name: "Soft Mint #90D3BE" },
                { label: "Chart 4 (Steel Navy)", var: "hsl(var(--chart-4))", name: "Steel Navy #26466D" },
                { label: "Chart 5 (Marine)", var: "hsl(var(--chart-5))", name: "Marine Teal #1F7A65" },
              ].map((c, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border p-3 flex flex-col gap-2 bg-card"
                >
                  <div className="h-10 rounded-lg shadow-inner" style={{ backgroundColor: c.var }} />
                  <div>
                    <p className="text-xs font-semibold text-foreground">{c.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{c.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. TYPOGRAPHY */}
        <section id="typography" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Type className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                2. Typography Hierarchy (Satoshi & Manrope)
              </h2>
              <p className="text-sm text-muted-foreground">
                Engineered for legibility, luxury editorial feel, and crisp tabular numbers.
              </p>
            </div>
          </div>

          <Card className="border border-border/80 divide-y divide-border/60">
            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Display 5xl</span>
                <p className="text-xs text-muted-foreground">Hero headline</p>
              </div>
              <div className="md:w-3/4">
                <p className="text-4xl sm:text-5xl font-extrabold font-heading tracking-tight text-foreground">
                  Preserve Wealth. Grow Legacy.
                </p>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Heading 1 (3xl)</span>
                <p className="text-xs text-muted-foreground">Page title / Section hero</p>
              </div>
              <div className="md:w-3/4">
                <h1 className="text-3xl font-bold font-heading tracking-tight text-foreground">
                  Holistic Wealth Management Solutions
                </h1>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Heading 2 (2xl)</span>
                <p className="text-xs text-muted-foreground">Section title</p>
              </div>
              <div className="md:w-3/4">
                <h2 className="text-2xl font-semibold font-heading tracking-tight text-foreground">
                  Strategic Asset Allocation & Portfolio Optimization
                </h2>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Heading 3 (xl)</span>
                <p className="text-xs text-muted-foreground">Card title / Subheader</p>
              </div>
              <div className="md:w-3/4">
                <h3 className="text-xl font-semibold text-foreground">
                  Client Investment Mandate Overview
                </h3>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Body Text</span>
                <p className="text-xs text-muted-foreground">Editorial & descriptive copy</p>
              </div>
              <div className="md:w-3/4">
                <p className="text-base text-foreground leading-relaxed">
                  Merchant Wealth combines institutional discipline with personalized investment
                  architectures. We steward client capital across market cycles with fiduciary diligence.
                </p>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <div className="md:w-1/4">
                <span className="text-xs font-mono text-muted-foreground uppercase">Tabular Financial Figures</span>
                <p className="text-xs text-muted-foreground">Curated currency & returns</p>
              </div>
              <div className="md:w-3/4 flex flex-wrap items-baseline gap-6">
                <div>
                  <span className="text-xs text-muted-foreground uppercase font-mono block">Current Portfolio AUM</span>
                  <span className="text-3xl font-extrabold font-mono tracking-tight text-foreground">
                    ₹ 4,82,50,000.00
                  </span>
                </div>
                <Badge variant="success" className="text-sm px-3 py-1 font-mono">
                  +18.4% Net Annualized
                </Badge>
              </div>
            </div>
          </Card>
        </section>

        {/* 3. BUTTONS MATRIX */}
        <section id="buttons" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <MousePointerClick className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                3. Button Components & Variants
              </h2>
              <p className="text-sm text-muted-foreground">
                Uniform geometry (rounded-xl), subtle elevation, and responsive interaction states.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Standard Variants */}
            <Card className="border border-border/80">
              <CardHeader>
                <CardTitle className="text-base">Style Variants</CardTitle>
                <CardDescription>Primary, Secondary, Accent, Outline, Ghost, Destructive</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3 items-center">
                <Button variant="default">Primary Navy</Button>
                <Button variant="secondary">Secondary Teal</Button>
                <Button variant="accent">Mint Accent</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="link">Link Style</Button>
              </CardContent>
            </Card>

            {/* Sizing Matrix */}
            <Card className="border border-border/80">
              <CardHeader>
                <CardTitle className="text-base">Size Scale</CardTitle>
                <CardDescription>xs (h-7), sm (h-9), default (h-10), lg (h-11), icon</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3 items-center">
                <Button size="xs" variant="default">
                  Extra Small (xs)
                </Button>
                <Button size="sm" variant="default">
                  Small (sm)
                </Button>
                <Button size="default" variant="default">
                  Default Size
                </Button>
                <Button size="lg" variant="default">
                  Large (lg)
                </Button>
                <Button size="icon" variant="outline">
                  <Search className="size-4" />
                </Button>
              </CardContent>
            </Card>

            {/* Interactive & Icon States */}
            <Card className="border border-border/80 md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Interactive & Icon States</CardTitle>
                <CardDescription>
                  Icon alignments, loading spinners, and disabled states adhering to shadcn rules.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4 items-center">
                <Button variant="default">
                  <ShieldCheck className="size-4" />
                  Secure Client Portal
                </Button>

                <Button variant="secondary">
                  Invest Now
                  <ArrowUpRight className="size-4" />
                </Button>

                <Button variant="accent">
                  <Sparkles className="size-4" />
                  Mint Accent
                </Button>

                <Button variant="outline" disabled>
                  <Lock className="size-4" />
                  Disabled Action
                </Button>

                <Button variant="default" disabled className="gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  Processing Order...
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 4. FORM & INPUT CONTROLS */}
        <section id="inputs" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Sliders className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                4. Input & Form Controls
              </h2>
              <p className="text-sm text-muted-foreground">
                Rounded-xl borders, subtle focus rings in brand teal, and accessibility labels.
              </p>
            </div>
          </div>

          <Card className="border border-border/80">
            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Standard Input */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input id="demo-name" placeholder="Hasan Merchant" />
                <span className="text-xs text-muted-foreground">Primary contact full name</span>
              </div>

              {/* Input with Icon */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-email" className="text-sm font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="size-4 text-muted-foreground absolute left-3.5 top-3 pointer-events-none" />
                  <Input id="demo-email" type="email" placeholder="client@merchantwealth.in" className="pl-10" />
                </div>
                <span className="text-xs text-muted-foreground">Used for confidential statements</span>
              </div>

              {/* Password with Eye Toggle */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="demo-password"
                    type={showPassword ? "text" : "password"}
                    defaultValue="SecureMerchant2026@"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <span className="text-xs text-muted-foreground">Encrypted via Supabase Auth</span>
              </div>

              {/* Select Dropdown */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm font-medium">Asset Class Category</Label>
                <Select defaultValue="equity">
                  <SelectTrigger>
                    <SelectValue placeholder="Select asset class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Growth Assets</SelectLabel>
                      <SelectItem value="equity">Equity & High-Growth Stocks</SelectItem>
                      <SelectItem value="mutual-funds">Actively Managed Mutual Funds</SelectItem>
                      <SelectItem value="real-estate">Commercial Real Estate (REITs)</SelectItem>
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel>Capital Preservation</SelectLabel>
                      <SelectItem value="bonds">Sovereign & Corporate Bonds</SelectItem>
                      <SelectItem value="gold">Sovereign Gold Bonds (SGB)</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground">Radix Select primitive</span>
              </div>

              {/* Investment Amount with Currency Prefix */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="demo-sip" className="text-sm font-medium">
                  Monthly SIP Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-sm text-muted-foreground pointer-events-none">
                    ₹
                  </span>
                  <Input id="demo-sip" type="number" defaultValue="50000" className="pl-8 font-mono" />
                </div>
                <span className="text-xs text-muted-foreground">Auto-debited on 5th of each month</span>
              </div>

              {/* Toggles and Checkboxes */}
              <div className="flex flex-col gap-4 justify-center pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <Label htmlFor="demo-switch" className="text-sm font-medium cursor-pointer">
                      Auto-Rebalance Portfolio
                    </Label>
                    <span className="text-xs text-muted-foreground">Triggered at ±5% drift</span>
                  </div>
                  <Switch id="demo-switch" defaultChecked />
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox id="demo-terms" defaultChecked />
                  <Label htmlFor="demo-terms" className="text-xs text-muted-foreground cursor-pointer">
                    Enable two-factor SMS & Email verification on transactions
                  </Label>
                </div>
              </div>

              {/* Textarea */}
              <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-2">
                <Label htmlFor="demo-notes" className="text-sm font-medium">
                  Client Wealth Goals & Risk Parameters
                </Label>
                <Textarea
                  id="demo-notes"
                  rows={3}
                  placeholder="Outline retirement timelines, capital liquidity buffers, and estate succession goals..."
                  defaultValue="Target retirement horizon 2038 with capital target ₹15 Crores. Willing to take moderate-to-high equity exposure over the initial 8 years."
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 5. FINANCIAL METRIC CARDS & KPI WIDGETS */}
        <section id="cards" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Layers className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                5. Financial Metric Cards & KPIs
              </h2>
              <p className="text-sm text-muted-foreground">
                High-density, glanceable financial widgets designed for user & admin dashboards.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total AUM Card */}
            <Card className="border border-border/80 hover:border-secondary/50 transition-all shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Client AUM
                </CardTitle>
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <DollarSign className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                <div className="text-3xl font-extrabold font-mono tracking-tight text-foreground">
                  ₹ 18.42 Cr
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Badge variant="success" className="gap-1 px-1.5 py-0">
                    <TrendingUp className="size-3" />
                    +14.2%
                  </Badge>
                  <span className="text-muted-foreground">vs last quarter</span>
                </div>
              </CardContent>
            </Card>

            {/* Active Mandates */}
            <Card className="border border-border/80 hover:border-secondary/50 transition-all shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Client Portfolios
                </CardTitle>
                <div className="size-8 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                  <ShieldCheck className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                <div className="text-3xl font-extrabold font-mono tracking-tight text-foreground">
                  148 Families
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Badge variant="secondary" className="px-1.5 py-0">
                    99.4%
                  </Badge>
                  <span className="text-muted-foreground">Annual retention rate</span>
                </div>
              </CardContent>
            </Card>

            {/* Monthly SIP Inflow */}
            <Card className="border border-border/80 hover:border-secondary/50 transition-all shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Monthly Recurring SIP
                </CardTitle>
                <div className="size-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                  <Calendar className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                <div className="text-3xl font-extrabold font-mono tracking-tight text-foreground">
                  ₹ 42.50 Lakhs
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Badge variant="accent" className="px-1.5 py-0">
                    +8 New SIPs
                  </Badge>
                  <span className="text-muted-foreground">registered this month</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 6. CHARTS & DATA VISUALIZATION */}
        <section id="charts" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <BarChart3 className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                6. Financial Charts (Recharts + Brand Palette)
              </h2>
              <p className="text-sm text-muted-foreground">
                Responsive, hardware-accelerated charts powered by CSS variables --chart-1 through --chart-5.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Area Chart: Portfolio Growth */}
            <Card className="border border-border/80">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold">Portfolio Growth Trajectory</CardTitle>
                    <CardDescription>Merchant Wealth Model vs Nifty 50 Benchmark</CardDescription>
                  </div>
                  <Badge variant="success">+56.0%</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={portfolioGrowthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorBenchmark" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.6} />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.75rem",
                          boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="portfolio"
                        name="Merchant Wealth"
                        stroke="hsl(var(--chart-2))"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorPortfolio)"
                      />
                      <Area
                        type="monotone"
                        dataKey="benchmark"
                        name="Nifty 50"
                        stroke="hsl(var(--chart-1))"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        fillOpacity={1}
                        fill="url(#colorBenchmark)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Donut Chart: Asset Allocation */}
            <Card className="border border-border/80">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold">Strategic Asset Allocation</CardTitle>
                    <CardDescription>Risk-adjusted multi-asset distribution</CardDescription>
                  </div>
                  <Badge variant="outline">Balanced Growth</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex flex-col sm:flex-row items-center gap-6">
                <div className="h-[240px] w-[240px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={assetAllocationData}
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {assetAllocationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                        formatter={(value: any) => [`${value}%`, "Weight"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2.5 w-full">
                  {assetAllocationData.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-medium text-foreground">{item.name}</span>
                      </div>
                      <span className="font-mono font-bold text-foreground">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Bar Chart: Monthly SIP Inflows */}
            <Card className="border border-border/80 lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold">Monthly SIP Inflow Scale (LTM)</CardTitle>
                    <CardDescription>Steady compounding inflow across market cycles</CardDescription>
                  </div>
                  <Badge variant="secondary">₹1.50L / month current</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlySIPData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.6} />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          borderColor: "hsl(var(--border))",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                        formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, "Inflow"]}
                      />
                      <Bar
                        dataKey="amount"
                        fill="hsl(var(--chart-2))"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 7. BADGES & STATUS TAGS */}
        <section id="badges" className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-heading">
                7. Badges & Status Indicators
              </h2>
              <p className="text-sm text-muted-foreground">
                Financial risk classifications, compliance flags, and portfolio tags.
              </p>
            </div>
          </div>

          <Card className="border border-border/80">
            <CardContent className="p-6 flex flex-wrap gap-3 items-center">
              <Badge variant="default">Admin Master</Badge>
              <Badge variant="secondary">Wealth Client</Badge>
              <Badge variant="accent">HNW / Accredited</Badge>
              <Badge variant="success">KYC Verified</Badge>
              <Badge variant="warning">Rebalance Pending</Badge>
              <Badge variant="destructive">High Risk Alert</Badge>
              <Badge variant="info">SIP Mandate Active</Badge>
              <Badge variant="outline">Tax Efficient</Badge>
            </CardContent>
          </Card>
        </section>

        {/* Footer Note */}
        <div className="border-t border-border/60 pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 Merchant Wealth. Design System standard specification.</p>
          <div className="flex items-center gap-4">
            <a href="#colors" className="hover:text-foreground transition-colors">Colors</a>
            <a href="#typography" className="hover:text-foreground transition-colors">Typography</a>
            <a href="#buttons" className="hover:text-foreground transition-colors">Buttons</a>
            <a href="#inputs" className="hover:text-foreground transition-colors">Inputs</a>
            <a href="#charts" className="hover:text-foreground transition-colors">Charts</a>
          </div>
        </div>
      </main>
    </div>
  );
}
