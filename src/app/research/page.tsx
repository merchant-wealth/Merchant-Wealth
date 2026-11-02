import ResearchPage from "@/views/ResearchPage";

export const metadata = {
    title: "Research & Insights | Merchant Wealth",
    description: "Market research, mutual fund educational insights, and economic analysis from Merchant Wealth.",
    alternates: {
        canonical: 'https://merchantwealth.in/research',
    },
};

export default function Page() {
    return <ResearchPage />;
}
