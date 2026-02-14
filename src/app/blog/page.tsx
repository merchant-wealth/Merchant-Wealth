import BlogPage from "@/views/BlogPage";

export const metadata = {
    title: "Blog | Merchant Wealth Insights",
    description: "Stay updated with the latest trends in wealth management, financial planning, and global markets.",
    alternates: {
        canonical: 'https://merchant-wealth.com/blog',
    },
};

export default function Page() {
    return <BlogPage />;
}
