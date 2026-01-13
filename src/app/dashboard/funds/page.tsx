"use client"

import { useState, useEffect, useMemo } from "react";
import { DashboardHeader } from "@/components/dashboard-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
    Search,
    Filter,
    TrendingUp,
    PieChart,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    ChevronLeft,
    ChevronRight,
    X
} from "lucide-react";
import FUNDS_DATA from "@/data/funds.json";

interface MutualFund {
    id: string;
    name: string;
    category: string;
    subCategory: string;
    fundHouse: string;
    nav: number;
    riskLevel: string;
    returns1y: number;
    returns3y: number;
    returns5y: number;
    expenseRatio: number;
    aum: number;
    volatility?: number;
}

const ITEMS_PER_PAGE = 30;

export default function FundsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState<{ key: keyof MutualFund; direction: 'asc' | 'desc' } | null>(null);
    const [funds, setFunds] = useState<MutualFund[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    // Filter states
    const [filters, setFilters] = useState({
        category: "",
        subCategory: "",
        fundHouse: "",
        returnsRange: [0, 50],
        expenseRange: [0, 3],
        aumRange: [0, 100000],
        riskLevel: ""
    });

    useEffect(() => {
        // Simulate loading for better UX
        setTimeout(() => {
            const items = (FUNDS_DATA as any).items || FUNDS_DATA;
            setFunds(items);
            setLoading(false);
        }, 500);
    }, []);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filters]);

    const handleSort = (key: keyof MutualFund) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 ml-1 opacity-50" />;
        }
        return sortConfig.direction === 'asc' ?
            <ArrowUp className="w-4 h-4 ml-1 text-primary" /> :
            <ArrowDown className="w-4 h-4 ml-1 text-primary" />;
    };

    const filteredFunds = useMemo(() => {
        return funds.filter(fund => {
            const matchesSearch = fund.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fund.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fund.fundHouse?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesCategory = !filters.category || filters.category === "all-categories" || fund.category === filters.category;
            const matchesSubCategory = !filters.subCategory || filters.subCategory === "all-subcategories" || fund.subCategory === filters.subCategory;
            const matchesFundHouse = !filters.fundHouse || filters.fundHouse === "all-fund-houses" || fund.fundHouse === filters.fundHouse;
            const matchesRisk = !filters.riskLevel || filters.riskLevel === "all-risk-levels" || fund.riskLevel === filters.riskLevel;

            const r1y = fund.returns1y || 0;
            const matchesReturns = filters.returnsRange[0] === 0 || (r1y >= filters.returnsRange[0] && r1y <= filters.returnsRange[1]);

            const expense = fund.expenseRatio || 0;
            const matchesExpense = filters.expenseRange[0] === 0 || (expense >= filters.expenseRange[0] && expense <= filters.expenseRange[1]);

            const aum = fund.aum || 0;
            const matchesAum = filters.aumRange[0] === 0 || (aum >= filters.aumRange[0] && aum <= filters.aumRange[1]);

            return matchesSearch && matchesCategory && matchesSubCategory && matchesFundHouse && matchesRisk && matchesReturns && matchesExpense && matchesAum;
        });
    }, [funds, searchTerm, filters]);

    const sortedFunds = useMemo(() => {
        return [...filteredFunds].sort((a, b) => {
            if (!sortConfig) return 0;
            const { key, direction } = sortConfig;
            let aValue = a[key] ?? 0;
            let bValue = b[key] ?? 0;

            if (typeof aValue === 'string') aValue = aValue.toLowerCase();
            if (typeof bValue === 'string') bValue = bValue.toLowerCase();

            if (aValue < bValue) return direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredFunds, sortConfig]);

    // Pagination Logic
    const totalPages = Math.ceil(sortedFunds.length / ITEMS_PER_PAGE);
    const paginatedFunds = sortedFunds.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const resetFilters = () => {
        setFilters({
            category: "",
            subCategory: "",
            fundHouse: "",
            returnsRange: [0, 50],
            expenseRange: [0, 3],
            aumRange: [0, 100000],
            riskLevel: ""
        });
        setSearchTerm("");
        setSortConfig(null);
    };

    // Helper implementations for formatting
    const formatCurrency = (amount: number | null | undefined) => !amount ? 'N/A' : amount >= 1000 ? `₹${(amount / 1000).toFixed(1)}K Cr` : `₹${amount.toFixed(0)} Cr`;
    const formatPercentage = (value: number | null | undefined) => value == null ? 'N/A' : `${value.toFixed(2)}%`;
    const formatNumber = (value: number | null | undefined) => value == null || isNaN(value) ? 'N/A' : value.toFixed(2);

    const getRiskStyles = (risk: string) => {
        const r = risk?.toLowerCase();
        if (r === 'very high') return 'bg-destructive/10 text-destructive border-destructive/20';
        if (r === 'high') return 'bg-orange-100 text-orange-700 border-orange-200';
        if (r === 'moderately high') return 'bg-amber-100 text-amber-700 border-amber-200';
        if (r === 'moderate') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        if (r === 'low to moderate') return 'bg-blue-100 text-blue-700 border-blue-200';
        if (r === 'low') return 'bg-green-100 text-green-700 border-green-200';
        return 'bg-gray-100 text-gray-700 border-gray-200';
    };

    const formatFundHouse = (fh: string) => fh?.replace('_MF', '').replace('MUTUALFUND', ' MF').replace(/_/g, ' ') || 'N/A';

    const uniqueCategories = [...new Set(funds.map(f => f.category).filter(Boolean))];
    const uniqueSubCategories = [...new Set(funds.map(f => f.subCategory).filter(Boolean))];
    const uniqueFundHouses = [...new Set(funds.map(f => f.fundHouse).filter(Boolean))];
    const uniqueRiskLevels = [...new Set(funds.map(f => f.riskLevel).filter(Boolean))];

    return (
        <div className="flex flex-col gap-6 p-6 font-sans">
            <DashboardHeader
                breadcrumbs={[
                    { label: "Dashboard", href: "/dashboard" },
                    { label: "Investments", href: "#" },
                    { label: "Fund Screener", href: "/dashboard/funds", active: true },
                ]}
            />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight">Mutual Fund Screener</h1>
                    <p className="text-muted-foreground">
                        Analyze and filter mutual funds to find the best investment opportunities.
                    </p>
                </div>
                <Badge variant="outline" className="px-3 py-1 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    Live Market Data
                </Badge>
            </div>

            <div className="space-y-6">
                {/* Filters Card */}
                <Card className="bg-card border-border/50 shadow-sm">
                    <CardHeader className="pb-3 px-6 pt-6">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-semibold flex items-center gap-2">
                                <Filter className="w-4 h-4 text-primary" />
                                Filters & Search
                            </CardTitle>
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 px-3 text-muted-foreground hover:text-foreground">
                                Reset All
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6 px-6 pb-6">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search funds by name, category, or AMC..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 h-11"
                            />
                        </div>

                        {/* Dropdown Filters */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Category */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">Category</Label>
                                <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-categories">All Categories</SelectItem>
                                        {uniqueCategories.map(c => <SelectItem key={c} value={c || ''}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            {/* Sub-Category */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">Sub-Category</Label>
                                <Select value={filters.subCategory} onValueChange={(value) => setFilters({ ...filters, subCategory: value })}>
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="All Sub-Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-subcategories">All Sub-Categories</SelectItem>
                                        {uniqueSubCategories.map(c => <SelectItem key={c} value={c || ''}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            {/* AMC */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">Fund House</Label>
                                <Select value={filters.fundHouse} onValueChange={(value) => setFilters({ ...filters, fundHouse: value })}>
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="All Fund Houses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-fund-houses">All Fund Houses</SelectItem>
                                        {uniqueFundHouses.map(c => <SelectItem key={c} value={c || ''}>{formatFundHouse(c)}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            {/* Risk */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-muted-foreground">Risk Level</Label>
                                <Select value={filters.riskLevel} onValueChange={(value) => setFilters({ ...filters, riskLevel: value })}>
                                    <SelectTrigger className="h-9">
                                        <SelectValue placeholder="All Risk Levels" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all-risk-levels">All Risk Levels</SelectItem>
                                        {uniqueRiskLevels.map(c => <SelectItem key={c} value={c || ''}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Sliders */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <Label className="text-xs font-medium">Min 1Y Return</Label>
                                    <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{filters.returnsRange[0]}% - {filters.returnsRange[1]}%</span>
                                </div>
                                <Slider value={filters.returnsRange} onValueChange={(v) => setFilters({ ...filters, returnsRange: v })} max={100} step={1} className="py-2" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <Label className="text-xs font-medium">Expense Ratio</Label>
                                    <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{filters.expenseRange[0]}% - {filters.expenseRange[1]}%</span>
                                </div>
                                <Slider value={filters.expenseRange} onValueChange={(v) => setFilters({ ...filters, expenseRange: v })} max={5} step={0.1} className="py-2" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <Label className="text-xs font-medium">AUM Size</Label>
                                    <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">₹{filters.aumRange[0]} - ₹{filters.aumRange[1]} Cr</span>
                                </div>
                                <Slider value={filters.aumRange} onValueChange={(v) => setFilters({ ...filters, aumRange: v })} max={100000} step={1000} className="py-2" />
                            </div>
                        </div>

                        {/* Active Filters Display */}
                        {(filters.category || filters.subCategory || filters.fundHouse || filters.riskLevel) && (
                            <div className="flex flex-wrap gap-2 pt-2 border-t border-border/50">
                                <span className="text-xs text-muted-foreground self-center mr-2">Active:</span>
                                {filters.category && filters.category !== "all-categories" && (
                                    <Badge variant="secondary" className="px-2 py-1 gap-1 hover:bg-muted" onClick={() => setFilters({ ...filters, category: "" })}>
                                        {filters.category} <X className="w-3 h-3 cursor-pointer" />
                                    </Badge>
                                )}
                                {filters.subCategory && filters.subCategory !== "all-subcategories" && (
                                    <Badge variant="secondary" className="px-2 py-1 gap-1 hover:bg-muted" onClick={() => setFilters({ ...filters, subCategory: "" })}>
                                        {filters.subCategory} <X className="w-3 h-3 cursor-pointer" />
                                    </Badge>
                                )}
                                {filters.fundHouse && filters.fundHouse !== "all-fund-houses" && (
                                    <Badge variant="secondary" className="px-2 py-1 gap-1 hover:bg-muted" onClick={() => setFilters({ ...filters, fundHouse: "" })}>
                                        {formatFundHouse(filters.fundHouse)} <X className="w-3 h-3 cursor-pointer" />
                                    </Badge>
                                )}
                                {filters.riskLevel && filters.riskLevel !== "all-risk-levels" && (
                                    <Badge variant="secondary" className="px-2 py-1 gap-1 hover:bg-muted" onClick={() => setFilters({ ...filters, riskLevel: "" })}>
                                        {filters.riskLevel} <X className="w-3 h-3 cursor-pointer" />
                                    </Badge>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Results Table */}
                <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
                    <CardHeader className="pb-3 px-6 pt-6 bg-muted/20 border-b border-border/40">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <PieChart className="w-4 h-4 text-primary" />
                                <h3 className="font-semibold text-lg">Results Found</h3>
                                <Badge variant="default" className="ml-2 rounded-full px-2.5 bg-primary/90 hover:bg-primary">
                                    {sortedFunds.length}
                                </Badge>
                            </div>
                            {/* Pagination Info Top */}
                            <div className="text-xs text-muted-foreground">
                                Showing {Math.min(sortedFunds.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}-{Math.min(sortedFunds.length, currentPage * ITEMS_PER_PAGE)} of {sortedFunds.length}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/40 sticky top-0 backdrop-blur-sm z-10">
                                    <tr className="border-b border-border/60">
                                        {[
                                            { k: 'name', l: 'Scheme Name' },
                                            { k: 'category', l: 'Category' },
                                            { k: 'aum', l: 'AUM' },
                                            { k: 'returns1y', l: '1Y Return' },
                                            { k: 'returns3y', l: '3Y Return' },
                                            { k: 'expenseRatio', l: 'Expense' },
                                            { k: 'riskLevel', l: 'Risk' },
                                            { k: 'action', l: '' }
                                        ].map((col) => (
                                            <th key={col.k} className="text-left p-4 font-medium text-muted-foreground whitespace-nowrap transition-colors hover:text-primary cursor-pointer select-none" onClick={() => col.k !== 'action' && handleSort(col.k as keyof MutualFund)}>
                                                <div className="flex items-center gap-1">
                                                    {col.l}
                                                    {col.k !== 'action' && getSortIcon(col.k)}
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/40">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={8} className="p-12 text-center text-muted-foreground">
                                                Loading funds data...
                                            </td>
                                        </tr>
                                    ) : paginatedFunds.length > 0 ? (
                                        paginatedFunds.map((fund) => (
                                            <tr key={fund.id} className="hover:bg-muted/30 transition-colors group">
                                                <td className="p-4">
                                                    <div className="font-semibold text-foreground group-hover:text-primary transition-colors max-w-xs truncate" title={fund.name}>{fund.name}</div>
                                                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                                                        <span className="bg-muted px-1 rounded truncate max-w-[150px]">{formatFundHouse(fund.fundHouse)}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <Badge variant="outline" className="font-normal border-border/60 text-xs whitespace-nowrap">{fund.category}</Badge>
                                                    <div className="text-[10px] text-muted-foreground mt-1 pl-1 truncate max-w-[100px]" title={fund.subCategory}>{fund.subCategory}</div>
                                                </td>
                                                <td className="p-4 font-mono text-xs whitespace-nowrap">{formatCurrency(fund.aum)}</td>
                                                <td className="p-4">
                                                    <div className={`font-medium ${fund.returns1y && fund.returns1y > 15 ? 'text-green-600' : ''}`}>
                                                        {formatPercentage(fund.returns1y)}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-muted-foreground">
                                                    {formatPercentage(fund.returns3y)}
                                                </td>
                                                <td className="p-4 font-mono text-xs">{formatPercentage(fund.expenseRatio)}</td>
                                                <td className="p-4">
                                                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${getRiskStyles(fund.riskLevel || '')} whitespace-nowrap`}>
                                                        {fund.riskLevel || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <Button variant="outline" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity h-8 text-xs">
                                                        Invest
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={8} className="p-12 text-center text-muted-foreground">
                                                No funds match your filtering criteria. <br />
                                                <Button variant="link" onClick={resetFilters} className="mt-2">Reset Filters</Button>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="border-t border-border/40 p-4 flex items-center justify-between bg-muted/20">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>

                                <div className="flex items-center gap-1 overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
                                    {/* Smart Pagination Display */}
                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                        .filter(p => p === 1 || p === totalPages || Math.abs(currentPage - p) <= 1)
                                        .map((page, index, array) => {
                                            const prev = array[index - 1];
                                            const showEllipsis = prev && page - prev > 1;
                                            return (
                                                <div key={page} className="flex items-center">
                                                    {showEllipsis && <span className="px-2 text-muted-foreground">...</span>}
                                                    <Button
                                                        variant={currentPage === page ? "default" : "ghost"}
                                                        size="sm"
                                                        onClick={() => setCurrentPage(page)}
                                                        className={`h-8 w-8 p-0 text-xs ${currentPage === page ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                                                    >
                                                        {page}
                                                    </Button>
                                                </div>
                                            );
                                        })
                                    }
                                </div>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
