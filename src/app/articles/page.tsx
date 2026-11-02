import BlogPage from "@/views/BlogPage";

export const metadata = {
    title: "Articles & Research | Merchant Wealth Insights",
    description: "Educational articles on mutual fund investing, SIP strategies, category comparisons, and financial literacy by Hasan Merchant (ARN-347114).",
    alternates: {
        canonical: "https://merchantwealth.in/articles",
    },
};

export default function ArticlesPage() {
    return <BlogPage />;
}

