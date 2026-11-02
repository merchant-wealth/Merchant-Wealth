import { SiteHeader } from '@/components/site-header';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Blog from '@/components/sections/Blog';
import FAQ from '@/components/sections/FAQ';
import CTA from '@/components/sections/CTA';
import Footer from '@/components/layout/Footer';
import { supabase } from "@/integrations/supabase/client";

export const revalidate = 60; // ISR cache with background revalidation for maximum speed

export const metadata = {
    title: "Merchant Wealth | AMFI-Registered Mutual Fund Distributor",
    description: "Simplifying mutual funds and empowering investors with transparent financial education, disciplined SIP structuring, and AMFI-registered mutual fund distribution.",
    alternates: {
        canonical: 'https://merchantwealth.in',
    },
};

async function getLatestBlogs() {
    try {
        const { data, error } = await supabase
            .from('blogs')
            .select(`
          id,
          title,
          slug,
          thumbnail_url,
          short_description,
          published_at,
          author_username
        `)
            .eq('is_published', true)
            .order('published_at', { ascending: false })
            .limit(3);

        if (error || !data) return [];
        return data.map(blog => ({
            ...blog,
            published_at: blog.published_at || new Date().toISOString()
        }));
    } catch (err) {
        console.error("Error fetching latest blogs on homepage:", err);
        return [];
    }
}

export default async function HomePage() {
    const blogPosts = await getLatestBlogs();

    return (
        <div className="relative min-h-screen">
            <SiteHeader />
            <main>
                <Hero />
                <Services />
                <Blog posts={blogPosts} />
                <FAQ />
                <CTA />
            </main>
            <Footer />
        </div>
    );
}
