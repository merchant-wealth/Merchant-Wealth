
export interface Fund {
    id: string;
    name: string;
    schemeCode: string; // AMFI Code
    category: "Equity" | "Debt" | "Hybrid" | "Commodity";
    subCategory: string;
    risk: "Low" | "Moderate" | "High" | "Very High";
    rating: number; // 1-5
    cagr3y: number;
    cagr5y: number;
    nav: number; // Fallback NAV if API fails
    minSip: number;
    fundSize: number; // in Crores
}

// Helper to generate random number in range
const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number) => parseFloat((Math.random() * (max - min) + min).toFixed(2));

const CATEGORIES = ["Equity", "Debt", "Hybrid", "Commodity"] as const;
const SUB_CATEGORIES = {
    Equity: ["Small Cap", "Mid Cap", "Large Cap", "Flexi Cap", "ELSS", "Sectoral"],
    Debt: ["Liquid", "Low Duration", "Corporate Bond", "Gilt", "Credit Risk"],
    Hybrid: ["Balanced Advantage", "Aggressive Hybrid", "Conservative Hybrid", "Arbitrage"],
    Commodity: ["Gold", "Silver", "Multi Commodity"]
};
const RISKS = ["Low", "Moderate", "High", "Very High"] as const;
const AMCS = ["SBI", "HDFC", "ICICI Prudential", "Nippon India", "Kotak", "Axis", "Aditya Birla Sun Life", "Quant", "Parag Parikh", "Mirae Asset"];

const generateFunds = (count: number): Fund[] => {
    return Array.from({ length: count }, (_, i) => {
        const cat = CATEGORIES[random(0, CATEGORIES.length - 1)];
        const subCats = SUB_CATEGORIES[cat];
        const subCat = subCats[random(0, subCats.length - 1)];
        const amc = AMCS[random(0, AMCS.length - 1)];

        return {
            id: (i + 1).toString(),
            name: `${amc} ${subCat} Fund ${random(1, 5) > 1 ? 'Direct' : 'Regular'} Plan`,
            schemeCode: (100000 + i).toString(),
            category: cat,
            subCategory: subCat,
            risk: RISKS[random(0, RISKS.length - 1)],
            rating: random(1, 5),
            cagr3y: randomFloat(-5, 45),
            cagr5y: randomFloat(-2, 35),
            nav: randomFloat(10, 2000),
            minSip: [100, 500, 1000, 5000][random(0, 3)],
            fundSize: random(50, 100000),
        };
    });
};

export const FUNDS: Fund[] = generateFunds(120); // Generate 120 funds for 4 pages of 30
