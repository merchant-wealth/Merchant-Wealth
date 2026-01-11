
import { Fund } from "@/lib/mock-data";
import { FundCard } from "@/components/features/fund-card";
import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";

interface SearchResultsProps {
    funds: Fund[] | null;
    onClear: () => void;
}

export function SearchResults({ funds, onClear }: SearchResultsProps) {
    if (!funds) return null;

    return (
        <section id="results" className="py-20 px-4 bg-muted/20 min-h-[50vh]">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-10">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Recommended Funds</h2>
                        <p className="text-muted-foreground mt-2">
                            We found {funds.length} funds matching your criteria.
                        </p>
                    </div>
                    <Button variant="outline" onClick={onClear}>
                        Clear Search
                    </Button>
                </div>

                {funds.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {funds.map((fund) => (
                            <FundCard key={fund.id} fund={fund} />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-background rounded-3xl border border-dashed">
                        <div className="bg-muted p-4 rounded-full mb-4">
                            <SearchX className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">No matching funds</h3>
                        <p className="text-muted-foreground mb-6 text-center max-w-md">
                            We couldn't find any funds matching exactly those criteria. Try adjusting your filters.
                        </p>
                        <Button onClick={onClear}>View All Funds</Button>
                    </div>
                )}
            </div>
        </section>
    );
}
