
"use client";

import { Fund } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, TrendingUp, AlertTriangle, RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface FundCardProps {
    fund: Fund;
}

export function FundCard({ fund }: FundCardProps) {
    const [liveNav, setLiveNav] = useState<number | null>(null);
    const [navDate, setNavDate] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNav = async () => {
            try {
                const res = await fetch(`https://api.mfapi.in/mf/${fund.schemeCode}`);
                const data = await res.json();
                if (data && data.data && data.data.length > 0) {
                    setLiveNav(parseFloat(data.data[0].nav));
                    setNavDate(data.data[0].date);
                }
            } catch (error) {
                console.error("Failed to fetch NAV", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNav();
    }, [fund.schemeCode]);

    return (
        <div className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm transition-all hover:shadow-glow hover:-translate-y-1">
            {/* Header */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <Badge variant="outline" className="mb-2 text-xs font-normal text-muted-foreground border-border/50">
                        {fund.category} • {fund.subCategory}
                    </Badge>
                    <h3 className="font-bold text-lg leading-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {fund.name}
                    </h3>
                </div>
                <div className="flex items-center bg-yellow-500/10 px-2 py-1 rounded min-w-fit">
                    <span className="text-sm font-bold text-yellow-600 mr-1">{fund.rating}</span>
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-muted/30 rounded-xl">
                <div className="col-span-2 flex justify-between items-center border-b border-border/50 pb-3 mb-1">
                    <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold flex items-center">
                            Current NAV
                            <span className="ml-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" title="Live Data" />
                        </p>
                        <div className="flex items-baseline gap-2">
                            {loading ? (
                                <div className="h-6 w-20 bg-muted animate-pulse rounded mt-1" />
                            ) : (
                                <span className="text-xl font-bold text-foreground">
                                    ₹{liveNav || fund.nav}
                                </span>
                            )}
                            {navDate && <span className="text-[10px] text-muted-foreground">({navDate})</span>}
                        </div>
                    </div>

                    <div className="text-right">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">3Y Returns</p>
                        <div className="flex items-center justify-end text-green-600 font-bold text-lg">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            {fund.cagr3y}%
                        </div>
                    </div>
                </div>

                <div>
                    <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
                    <div className={`flex items-center font-medium text-sm ${fund.risk.includes("High") ? "text-red-500" :
                            fund.risk === "Moderate" ? "text-yellow-600" : "text-green-600"
                        }`}>
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {fund.risk}
                    </div>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground mb-1">Fund Size</p>
                    <p className="font-semibold text-sm">₹{fund.fundSize}Cr</p>
                </div>
            </div>

            {/* Footer / Action */}
            <div className="flex items-center justify-between mt-auto">
                <Button className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all font-semibold shadow-none hover:shadow-lg">
                    Invest Now
                </Button>
            </div>
        </div>
    );
}
