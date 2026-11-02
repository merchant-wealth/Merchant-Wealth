import BlogPage from "@/views/BlogPage";

export const metadata = {
    title: "Blog | Merchant Wealth Insights",
    description: "Educational insights on mutual fund investing, SIP strategies, category comparisons, and financial literacy by Hasan Merchant (ARN-347114).",
    alternates: {
        canonical: 'https://merchantwealth.in/blog',
    },
};

export default function Page() {
    return <BlogPage />;
}
