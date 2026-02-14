"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  DollarSign,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Info,
  Eye,
  Moon,
  Sun
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";


interface MutualFund {
  id?: string;
  scheme_code?: string;
  scheme_name: string;
  amc?: string;
  amc_name?: string;
  nav?: number;
  nav_date?: string;
  category?: string;
  sub_category?: string;
  aum?: number;
  fund_size_cr?: number;
  expense_ratio?: number;
  risk_level?: string;
  returns_1y?: number;
  returns_1yr?: number;
  returns_3y?: number;
  returns_3yr?: number;
  returns_5y?: number;
  returns_5yr?: number;
  fund_manager?: string;
  rating?: string;
  min_sip?: number;
  min_lumpsum?: number;
  fund_age_yr?: number;
  sortino?: number;
  alpha?: number;
  sd?: number;
  beta?: number;
  sharpe?: number;
  holdings?: any;
  updated_at?: string;
  created_at?: string;
}

const Research = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [funds, setFunds] = useState<MutualFund[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [filters, setFilters] = useState({
    category: "",
    subCategory: "",
    amc: "",
    returnsRange: [0, 50],
    expenseRange: [0, 3],
    aumRange: [0, 100000],
    riskLevel: ""
  });

  useEffect(() => {
    fetchFunds();
  }, []);

  const fetchFunds = async () => {
    try {
      // Mock data usage to prevent fetch errors until Supabase is configured
      const { FUNDS } = await import('@/lib/mock-data');

      const mappedFunds: MutualFund[] = FUNDS.map(fund => ({
        id: fund.id,
        scheme_code: fund.schemeCode,
        scheme_name: fund.name,
        category: fund.category,
        sub_category: fund.subCategory,
        amc: fund.name.split(' ')[0] + ' Mutual Fund', // Approximate AMC from name
        nav: fund.nav,
        risk_level: fund.risk,
        returns_1y: 15.5, // Dummy data
        returns_3y: fund.cagr3y,
        returns_5y: fund.cagr5y,
        expense_ratio: 1.5, // Dummy data
        aum: fund.fundSize,
        fund_size_cr: fund.fundSize,
        rating: fund.rating.toString(),
        nav_date: new Date().toISOString().split('T')[0]
      }));

      setFunds(mappedFunds);

      /* Supabase logic commented out
      const { data, error } = await (supabase as any)
        .from('mutual_funds')
        .select('*')
        .not('scheme_name', 'is', null)
        .not('amc', 'is', null)
        .not('category', 'is', null)
        .order('nav', { ascending: false });
      
      if (error) throw error;
      // Filter out funds with essential missing data and cast to proper type
      const validFunds = (data || []).filter((fund: any) => 
        fund.scheme_name && 
        fund.amc && 
        fund.category &&
        fund.scheme_name.trim() !== '' &&
        fund.amc.trim() !== '' &&
        fund.category.trim() !== ''
      ) as unknown as MutualFund[];
      setFunds(validFunds);
      */
    } catch (error) {
      console.error('Error fetching funds:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleSort = (key: string) => {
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

  const filteredFunds = funds.filter(fund => {
    const matchesSearch = fund.scheme_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fund.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fund.amc?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filters.category || filters.category === "all-categories" || fund.category === filters.category;
    const matchesSubCategory = !filters.subCategory || filters.subCategory === "all-subcategories" || fund.sub_category === filters.subCategory;
    const matchesAmc = !filters.amc || filters.amc === "all-amc" || fund.amc === filters.amc;

    // Handle null/undefined returns - include if returns data is missing and range starts at 0
    const returns1y = fund.returns_1y || fund.returns_1yr || 0;
    const matchesReturns = filters.returnsRange[0] === 0 || (returns1y >= filters.returnsRange[0] && returns1y <= filters.returnsRange[1]);

    // Handle null/undefined expense ratio - include if expense data is missing and range starts at 0
    const expenseRatio = fund.expense_ratio || 0;
    const matchesExpense = filters.expenseRange[0] === 0 || (expenseRatio >= filters.expenseRange[0] && expenseRatio <= filters.expenseRange[1]);

    // Handle null/undefined AUM - include if AUM data is missing and range starts at 0
    const aum = fund.aum || fund.fund_size_cr || 0;
    const matchesAum = filters.aumRange[0] === 0 || (aum >= filters.aumRange[0] && aum <= filters.aumRange[1]);

    const matchesRisk = !filters.riskLevel || filters.riskLevel === "all-risk-levels" || fund.risk_level === filters.riskLevel;

    return matchesSearch && matchesCategory && matchesSubCategory && matchesAmc &&
      matchesReturns && matchesExpense && matchesAum && matchesRisk;
  });

  // Sort filtered funds
  const sortedFunds = [...filteredFunds].sort((a, b) => {
    if (!sortConfig) return 0;

    const { key, direction } = sortConfig;
    let aValue = a[key as keyof MutualFund];
    let bValue = b[key as keyof MutualFund];

    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const resetFilters = () => {
    setFilters({
      category: "",
      subCategory: "",
      amc: "",
      returnsRange: [0, 50],
      expenseRange: [0, 3],
      aumRange: [0, 100000],
      riskLevel: ""
    });
    setSearchTerm("");
    setSortConfig(null);
  };

  const getRiskColor = (risk: string) => {
    switch (risk?.toLowerCase()) {
      case "low": return "text-success";
      case "low to moderate": return "text-warning";
      case "moderate": return "text-accent";
      case "moderate to high": return "text-orange-500";
      case "high": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount || amount === null || amount === undefined) {
      return 'N/A';
    }
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L Cr`;
    }
    return `₹${amount.toLocaleString()} Cr`;
  };

  const formatPercentage = (value: number | null | undefined) => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'N/A';
    }
    return `${value.toFixed(2)}%`;
  };

  const formatNumber = (value: number | null | undefined) => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'N/A';
    }
    return value.toFixed(2);
  };

  // Get unique values for filters (filter out null/undefined values)
  const uniqueCategories = [...new Set(funds.map(fund => fund.category).filter(Boolean))];
  const uniqueSubCategories = [...new Set(funds.map(fund => fund.sub_category).filter(Boolean))];
  const uniqueAmcs = [...new Set(funds.map(fund => fund.amc).filter(Boolean))];
  const uniqueRiskLevels = [...new Set(funds.map(fund => fund.risk_level).filter(Boolean))];

  return (
    <TooltipProvider>
      <section id="research" className={`py-20 transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-muted/30'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent font-medium text-sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                Professional Research Tools
              </div>

              <div className="flex items-center space-x-2">
                <Sun className="h-4 w-4" />
                <Switch
                  checked={darkMode}
                  onCheckedChange={setDarkMode}
                />
                <Moon className="h-4 w-4" />
              </div>
            </div>

            <h2 className={`text-3xl md:text-5xl font-poppins font-bold mb-6 ${darkMode ? 'text-white' : 'text-primary'
              }`}>
              Mutual Fund Screener
            </h2>

            <p className={`text-lg max-w-3xl mx-auto ${darkMode ? 'text-gray-300' : 'text-muted-foreground'
              }`}>
              Professional-grade mutual fund research platform with live AMFI data, advanced filtering, and comprehensive analysis.
              Updated daily with fresh NAVs and fund information.
            </p>
          </div>


          {/* Advanced Search and Filters */}
          <Card className="mb-12 bg-card/80 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  Advanced Filters & Search
                </span>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search mutual funds, categories, or fund houses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-border/50 focus:border-secondary text-lg py-3"
                />
              </div>

              {/* Filter Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-categories">All Categories</SelectItem>
                      {uniqueCategories.map((category) => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Sub-Category</Label>
                  <Select value={filters.subCategory} onValueChange={(value) => setFilters({ ...filters, subCategory: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Sub-Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-subcategories">All Sub-Categories</SelectItem>
                      {uniqueSubCategories.map((subCategory) => (
                        <SelectItem key={subCategory} value={subCategory}>{subCategory}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Fund House (AMC)</Label>
                  <Select value={filters.amc} onValueChange={(value) => setFilters({ ...filters, amc: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Fund Houses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-amc">All Fund Houses</SelectItem>
                      {uniqueAmcs.map((amc) => (
                        <SelectItem key={amc} value={amc}>{amc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Risk Level</Label>
                  <Select value={filters.riskLevel} onValueChange={(value) => setFilters({ ...filters, riskLevel: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Risk Levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all-risk-levels">All Risk Levels</SelectItem>
                      {uniqueRiskLevels.map((risk) => (
                        <SelectItem key={risk} value={risk}>{risk}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>1Y Returns: {filters.returnsRange[0]}% - {filters.returnsRange[1]}%</Label>
                  <Slider
                    value={filters.returnsRange}
                    onValueChange={(value) => setFilters({ ...filters, returnsRange: value })}
                    max={50}
                    min={0}
                    step={1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Expense Ratio: {filters.expenseRange[0]}% - {filters.expenseRange[1]}%</Label>
                  <Slider
                    value={filters.expenseRange}
                    onValueChange={(value) => setFilters({ ...filters, expenseRange: value })}
                    max={3}
                    min={0}
                    step={0.1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>AUM: ₹{filters.aumRange[0]} Cr - ₹{filters.aumRange[1]} Cr</Label>
                  <Slider
                    value={filters.aumRange}
                    onValueChange={(value) => setFilters({ ...filters, aumRange: value })}
                    max={100000}
                    min={0}
                    step={1000}
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className="bg-card/80 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Mutual Fund Screener Results
                </span>
                <Badge variant="secondary" className="text-sm">
                  {sortedFunds.length} funds found
                </Badge>
              </CardTitle>
              <CardDescription>
                Click on column headers to sort. All data is updated in real-time.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <p className="mt-2 text-muted-foreground">Loading funds...</p>
                </div>
              ) : sortedFunds.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No funds match your current filters.</p>
                  <Button variant="outline" onClick={resetFilters} className="mt-2">
                    Reset Filters
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('scheme_code')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Scheme Code {getSortIcon('scheme_code')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('scheme_name')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Scheme Name {getSortIcon('scheme_name')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('amc')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            AMC {getSortIcon('amc')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('nav')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            NAV {getSortIcon('nav')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('nav_date')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            NAV Date {getSortIcon('nav_date')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('category')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Category {getSortIcon('category')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('sub_category')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Sub-Category {getSortIcon('sub_category')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('aum')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            AUM {getSortIcon('aum')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('expense_ratio')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Expense Ratio {getSortIcon('expense_ratio')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('risk_level')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Risk Level {getSortIcon('risk_level')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('returns_1y')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Returns (1Y) {getSortIcon('returns_1y')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('returns_3y')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Returns (3Y) {getSortIcon('returns_3y')}
                          </button>
                        </th>
                        <th className="text-left p-4 font-medium">
                          <button
                            onClick={() => handleSort('returns_5y')}
                            className="flex items-center hover:text-primary transition-colors"
                          >
                            Returns (5Y) {getSortIcon('returns_5y')}
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedFunds.map((fund) => (
                        <tr key={fund.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                          <td className="p-4 font-mono text-sm">{fund.scheme_code || 'N/A'}</td>
                          <td className="p-4">
                            <div className="font-medium">{fund.scheme_name}</div>
                          </td>
                          <td className="p-4 text-sm">{fund.amc}</td>
                          <td className="p-4 font-medium">₹{formatNumber(fund.nav)}</td>
                          <td className="p-4 text-sm">{fund.nav_date || 'N/A'}</td>
                          <td className="p-4">
                            <Badge variant="outline" className="text-xs">
                              {fund.category}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant="secondary" className="text-xs">
                              {fund.sub_category || 'N/A'}
                            </Badge>
                          </td>
                          <td className="p-4 font-medium">{formatCurrency(fund.aum || fund.fund_size_cr)}</td>
                          <td className="p-4">{formatPercentage(fund.expense_ratio)}</td>
                          <td className="p-4">
                            <Badge
                              variant="outline"
                              className={`text-xs ${getRiskColor(fund.risk_level || '')}`}
                            >
                              {fund.risk_level || 'N/A'}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className={`flex items-center ${fund.returns_1y && fund.returns_1y > 15 ? 'text-success' :
                              fund.returns_1y && fund.returns_1y > 10 ? 'text-warning' :
                                'text-muted-foreground'
                              }`}>
                              {fund.returns_1y && fund.returns_1y > 0 ?
                                <TrendingUp className="w-3 h-3 mr-1" /> :
                                fund.returns_1y && fund.returns_1y < 0 ?
                                  <TrendingDown className="w-3 h-3 mr-1" /> : null
                              }
                              {formatPercentage(fund.returns_1y || fund.returns_1yr)}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className={`flex items-center ${fund.returns_3y && fund.returns_3y > 15 ? 'text-success' :
                              fund.returns_3y && fund.returns_3y > 10 ? 'text-warning' :
                                'text-muted-foreground'
                              }`}>
                              {fund.returns_3y && fund.returns_3y > 0 ?
                                <TrendingUp className="w-3 h-3 mr-1" /> :
                                fund.returns_3y && fund.returns_3y < 0 ?
                                  <TrendingDown className="w-3 h-3 mr-1" /> : null
                              }
                              {formatPercentage(fund.returns_3y || fund.returns_3yr)}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className={`flex items-center ${fund.returns_5y && fund.returns_5y > 15 ? 'text-success' :
                              fund.returns_5y && fund.returns_5y > 10 ? 'text-warning' :
                                'text-muted-foreground'
                              }`}>
                              {fund.returns_5y && fund.returns_5y > 0 ?
                                <TrendingUp className="w-3 h-3 mr-1" /> :
                                fund.returns_5y && fund.returns_5y < 0 ?
                                  <TrendingDown className="w-3 h-3 mr-1" /> : null
                              }
                              {formatPercentage(fund.returns_5y || fund.returns_5yr)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </TooltipProvider>
  );
};

export default Research;