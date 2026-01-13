"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
    Search,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    PieChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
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
    rating?: number;
    volatility?: number;
}

export function ScreenerWidget() {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState<{ key: keyof MutualFund; direction: 'asc' | 'desc' } | null>(null);
    const [funds, setFunds] = useState<MutualFund[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    // Filter states
    const [filters, setFilters] = useState({
        category: "",
        subCategory: "",
        fundHouse: "",
        returnsRange: [0, 50],
        expenseRange: [0, 3],
        aumRange: [0, 1000000],
        riskLevel: ""
    });

    // Initialize Data
    const [lastUpdated, setLastUpdated] = useState<string | null>(null);

    useEffect(() => {
        // Handle both legacy array format and new object format with metadata
        const rawData: any = FUNDS_DATA;
        let data: MutualFund[] = [];
        let updated: string | null = null;

        if (Array.isArray(rawData)) {
            data = rawData as MutualFund[];
        } else if (rawData && Array.isArray(rawData.items)) {
            data = rawData.items as MutualFund[];
            updated = rawData.lastUpdated || null;
        }

        setFunds(data);
        setLastUpdated(updated);
    }, []);

    // Optimized Data Calculation
    const { uniqueCategories, uniqueSubCategories, uniqueFundHouses, uniqueRiskLevels } = useMemo(() => {
        return {
            uniqueCategories: [...new Set(funds.map(f => f.category).filter(Boolean))],
            uniqueSubCategories: [...new Set(funds.map(f => f.subCategory).filter(Boolean))],
            uniqueFundHouses: [...new Set(funds.map(f => f.fundHouse).filter(Boolean))],
            uniqueRiskLevels: [...new Set(funds.map(f => f.riskLevel).filter(Boolean))]
        };
    }, [funds]);

    // Optimized Filtering & Sorting
    const filteredFunds = useMemo(() => {
        let results = funds.filter(fund => {
            // Search logic
            const matchesSearch = !searchTerm ||
                fund.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fund.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                fund.fundHouse.toLowerCase().includes(searchTerm.toLowerCase());

            if (!matchesSearch) return false;

            // Dropdown filters
            if (filters.category && filters.category !== "all-categories" && fund.category !== filters.category) return false;
            if (filters.subCategory && filters.subCategory !== "all-subcategories" && fund.subCategory !== filters.subCategory) return false;
            if (filters.fundHouse && filters.fundHouse !== "all-fund-houses" && fund.fundHouse !== filters.fundHouse) return false;
            if (filters.riskLevel && filters.riskLevel !== "all-risk-levels" && fund.riskLevel !== filters.riskLevel) return false;

            // Range filters
            const r1y = fund.returns1y || 0;
            if (filters.returnsRange[0] !== 0 && (r1y < filters.returnsRange[0] || r1y > filters.returnsRange[1])) return false;

            const expenseRatio = fund.expenseRatio || 0;
            if (filters.expenseRange[0] !== 0 && (expenseRatio < filters.expenseRange[0] || expenseRatio > filters.expenseRange[1])) return false;

            const aum = fund.aum || 0;
            if (filters.aumRange[0] !== 0 && (aum < filters.aumRange[0] || aum > filters.aumRange[1])) return false;

            return true;
        });

        // Sort Results
        if (sortConfig) {
            results.sort((a, b) => {
                const { key, direction } = sortConfig;
                let aValue = a[key] ?? 0;
                let bValue = b[key] ?? 0;

                if (typeof aValue === 'string') aValue = aValue.toLowerCase();
                if (typeof bValue === 'string') bValue = bValue.toLowerCase();

                if (aValue < bValue) return direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return results;
    }, [funds, searchTerm, filters, sortConfig]);

    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 20;

    const handleFind = () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setCurrentPage(1);
            setIsDialogOpen(true);
        }, 800);
    };

    // Pagination Logic
    const totalPages = Math.ceil(filteredFunds.length / ITEMS_PER_PAGE);
    const paginatedFunds = filteredFunds.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleSort = (key: keyof MutualFund) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 ml-1" />;
        }
        return sortConfig.direction === 'asc' ?
            <ArrowUp className="w-4 h-4 ml-1" /> :
            <ArrowDown className="w-4 h-4 ml-1" />;
    };

    const resetFilters = () => {
        setFilters({
            category: "",
            subCategory: "",
            fundHouse: "",
            returnsRange: [0, 50],
            expenseRange: [0, 3],
            aumRange: [0, 1000000],
            riskLevel: ""
        });
        setSearchTerm("");
        setSortConfig(null);
    };

    const getRiskColor = (risk: string) => {
        switch (risk?.toLowerCase()) {
            case "low": return "text-green-500";
            case "low to moderate": return "text-lime-500";
            case "moderate": return "text-yellow-500";
            case "moderate to high": return "text-orange-500";
            case "high": return "text-red-500";
            case "very high": return "text-red-700";
            default: return "text-muted-foreground";
        }
    };

    const formatCurrency = (amount: number) => {
        if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k Cr`;
        return `₹${amount.toLocaleString()} Cr`;
    };

    const formatPercentage = (value: number) => `${value.toFixed(2)}%`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            viewport={{ once: true }}
            className="w-full max-w-6xl mx-auto mt-8 relative z-20 font-satoshi"
        >
            <Card className="rounded-[2.5rem] border border-white/40 bg-white/60 backdrop-blur-2xl shadow-xl overflow-hidden">
                <CardContent className="space-y-5 p-5 md:p-6">
                    {/* Primary Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Category</Label>
                            <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                                <SelectTrigger className="h-10 rounded-full border-slate-200 bg-white/50 hover:bg-white/80 transition-all text-xs font-medium focus:ring-secondary/20">
                                    <SelectValue placeholder="All Categories" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-100/50 backdrop-blur-xl bg-white/90">
                                    <SelectItem value="all-categories">All Categories</SelectItem>
                                    {uniqueCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Sub-Category</Label>
                            <Select value={filters.subCategory} onValueChange={(value) => setFilters({ ...filters, subCategory: value })}>
                                <SelectTrigger className="h-10 rounded-full border-slate-200 bg-white/50 hover:bg-white/80 transition-all text-xs font-medium focus:ring-secondary/20">
                                    <SelectValue placeholder="All Sub-Categories" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-100/50 backdrop-blur-xl bg-white/90">
                                    <SelectItem value="all-subcategories">All Sub-Categories</SelectItem>
                                    {uniqueSubCategories.map(sc => <SelectItem key={sc || 'na'} value={sc || 'na'}>{sc || 'N/A'}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Fund House</Label>
                            <Select value={filters.fundHouse} onValueChange={(value) => setFilters({ ...filters, fundHouse: value })}>
                                <SelectTrigger className="h-10 rounded-full border-slate-200 bg-white/50 hover:bg-white/80 transition-all text-xs font-medium focus:ring-secondary/20">
                                    <SelectValue placeholder="All Fund Houses" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-100/50 backdrop-blur-xl bg-white/90">
                                    <SelectItem value="all-fund-houses">All Fund Houses</SelectItem>
                                    {uniqueFundHouses.map(a => <SelectItem key={a} value={a}>{a.replace('_MF', '').replace('MUTUALFUND', ' MF')}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Risk Level</Label>
                            <Select value={filters.riskLevel} onValueChange={(value) => setFilters({ ...filters, riskLevel: value })}>
                                <SelectTrigger className="h-10 rounded-full border-slate-200 bg-white/50 hover:bg-white/80 transition-all text-xs font-medium focus:ring-secondary/20">
                                    <SelectValue placeholder="All Risk Levels" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-100/50 backdrop-blur-xl bg-white/90">
                                    <SelectItem value="all-risk-levels">All Risk Levels</SelectItem>
                                    {uniqueRiskLevels.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Sliders */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                        <div className="space-y-2 px-1">
                            <div className="flex justify-between items-center">
                                <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">1Y Returns</Label>
                                <Badge variant="secondary" className="rounded-full px-2 py-0.5 font-satoshi font-medium text-[10px] bg-secondary/10 text-secondary border-0">
                                    {filters.returnsRange[0]}% - {filters.returnsRange[1]}%
                                </Badge>
                            </div>
                            <Slider
                                value={filters.returnsRange}
                                onValueChange={(value) => setFilters({ ...filters, returnsRange: value })}
                                max={50} min={-20} step={1}
                                className="py-1.5 [&_.range-thumb]:h-4 [&_.range-thumb]:w-4 [&_.range-thumb]:border-2 [&_.range-thumb]:border-white [&_.range-thumb]:shadow-md"
                            />
                        </div>

                        <div className="space-y-2 px-1">
                            <div className="flex justify-between items-center">
                                <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Expense Ratio</Label>
                                <Badge variant="secondary" className="rounded-full px-2 py-0.5 font-satoshi font-medium text-[10px] bg-secondary/10 text-secondary border-0">
                                    {filters.expenseRange[0]}% - {filters.expenseRange[1]}%
                                </Badge>
                            </div>
                            <Slider
                                value={filters.expenseRange}
                                onValueChange={(value) => setFilters({ ...filters, expenseRange: value })}
                                max={3} min={0} step={0.1}
                                className="py-1.5 [&_.range-thumb]:h-4 [&_.range-thumb]:w-4 [&_.range-thumb]:border-2 [&_.range-thumb]:border-white [&_.range-thumb]:shadow-md"
                            />
                        </div>

                        <div className="space-y-2 px-1">
                            <div className="flex justify-between items-center">
                                <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">AUM (Cr)</Label>
                                <Badge variant="secondary" className="rounded-full px-2 py-0.5 font-satoshi font-medium text-[10px] bg-secondary/10 text-secondary border-0">
                                    ₹{filters.aumRange[0]} - ₹{filters.aumRange[1]}
                                </Badge>
                            </div>
                            <Slider
                                value={filters.aumRange}
                                onValueChange={(value) => setFilters({ ...filters, aumRange: value })}
                                max={1000000} min={0} step={1000}
                                className="py-1.5 [&_.range-thumb]:h-4 [&_.range-thumb]:w-4 [&_.range-thumb]:border-2 [&_.range-thumb]:border-white [&_.range-thumb]:shadow-md"
                            />
                        </div>
                    </div>

                    {/* Action Button & Results Dialog */}
                    <div className="flex justify-between items-center pt-4 border-t border-slate-200/50 mt-4">
                        <div className="flex items-center gap-3">
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="text-slate-500 hover:text-destructive hover:bg-destructive/5 rounded-full px-4 h-9 text-xs font-semibold tracking-wide">
                                Reset Filters
                            </Button>
                            {lastUpdated && (
                                <span className="text-[10px] text-slate-400 font-medium tracking-wide hidden sm:inline-block">
                                    UPDATED: {new Date(lastUpdated).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }).toUpperCase()}
                                </span>
                            )}
                        </div>

                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button
                                    size="lg"
                                    onClick={(e) => { e.preventDefault(); handleFind(); }}
                                    disabled={isLoading}
                                    className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-full h-12 px-10 text-sm font-bold tracking-widest transition-all uppercase active:scale-95"
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>Processing</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Search className="w-4 h-4 mr-2" />
                                            Find
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-[70vw] w-[90vw] h-[85vh] flex flex-col p-0 gap-0 bg-white shadow-2xl">
                                <DialogHeader className="p-6 border-b border-slate-100 pb-4 flex-none">
                                    <DialogTitle className="flex items-center gap-2 text-xl">
                                        <PieChart className="w-5 h-5 text-primary" />
                                        Filtered Results
                                        <Badge variant="secondary" className="ml-2 font-normal">
                                            {filteredFunds.length} funds found
                                        </Badge>
                                        {lastUpdated && (
                                            <span className="ml-auto text-xs text-slate-400 font-normal hidden md:inline-block">
                                                Updated: {new Date(lastUpdated).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                                            </span>
                                        )}
                                    </DialogTitle>
                                </DialogHeader>

                                <div className="flex-1 overflow-auto p-0 min-h-0">
                                    {filteredFunds.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                            <Search className="w-12 h-12 mb-4 opacity-20" />
                                            <p>No funds match your current filters.</p>
                                        </div>
                                    ) : (
                                        <div className="w-full">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10">
                                                    <tr>
                                                        <th className="px-4 py-3 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('name')}>
                                                            <div className="flex items-center">Fund Name {getSortIcon('name')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('category')}>
                                                            <div className="flex items-center">Category {getSortIcon('category')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('returns1y')}>
                                                            <div className="flex items-center justify-end">1Y Rtn {getSortIcon('returns1y')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('returns3y')}>
                                                            <div className="flex items-center justify-end">3Y Rtn {getSortIcon('returns3y')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('returns5y')}>
                                                            <div className="flex items-center justify-end">5Y Rtn {getSortIcon('returns5y')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('expenseRatio')}>
                                                            <div className="flex items-center justify-end">Exp Ratio {getSortIcon('expenseRatio')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100" onClick={() => handleSort('aum')}>
                                                            <div className="flex items-center justify-end">AUM {getSortIcon('aum')}</div>
                                                        </th>
                                                        <th className="px-4 py-3 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('riskLevel')}>
                                                            <div className="flex items-center">Risk {getSortIcon('riskLevel')}</div>
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {paginatedFunds.map((fund) => (
                                                        <tr key={fund.id} className="hover:bg-slate-50/50 transition-colors">
                                                            <td className="px-4 py-3 font-medium text-slate-900 max-w-[250px] truncate" title={fund.name}>
                                                                {fund.name}
                                                                <div className="text-[10px] text-slate-400 font-normal">{fund.fundHouse.replace('_MF', '').replace('MUTUALFUND', ' MF')}</div>
                                                            </td>
                                                            <td className="px-4 py-3 text-slate-600">
                                                                <Badge variant="outline" className="font-normal text-[10px] bg-slate-50">{fund.category}</Badge>
                                                            </td>
                                                            <td className={`px-4 py-3 text-right font-medium ${fund.returns1y >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                                {formatPercentage(fund.returns1y)}
                                                            </td>
                                                            <td className={`px-4 py-3 text-right font-medium ${fund.returns3y >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                                {formatPercentage(fund.returns3y)}
                                                            </td>
                                                            <td className={`px-4 py-3 text-right font-medium ${fund.returns5y >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                                {fund.returns5y ? formatPercentage(fund.returns5y) : '-'}
                                                            </td>
                                                            <td className="px-4 py-3 text-right text-slate-600">{fund.expenseRatio.toFixed(2)}%</td>
                                                            <td className="px-4 py-3 text-right text-slate-600 whitespace-nowrap">{formatCurrency(fund.aum)}</td>
                                                            <td className="px-4 py-3 text-slate-600">
                                                                <span className={`text-xs font-medium ${getRiskColor(fund.riskLevel)}`}>
                                                                    {fund.riskLevel}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>

                                {/* Pagination Controls */}
                                {filteredFunds.length > 0 && (
                                    <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 flex-none z-20">
                                        <div className="text-xs text-slate-500">
                                            Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, filteredFunds.length)}</span> of <span className="font-medium">{filteredFunds.length}</span> results
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline" size="sm"
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                                className="h-8 w-8 p-0"
                                            >
                                                <ArrowDown className="w-4 h-4 rotate-90" />
                                            </Button>
                                            <span className="text-xs font-medium text-slate-600">Page {currentPage} of {totalPages}</span>
                                            <Button
                                                variant="outline" size="sm"
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                                className="h-8 w-8 p-0"
                                            >
                                                <ArrowUp className="w-4 h-4 rotate-90" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
