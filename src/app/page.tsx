import { SiteHeader } from '@/components/site-header';
import Hero from '@/components/sections/Hero';
import Services from '@/components/sections/Services';
import Blog from '@/components/sections/Blog';
import FAQ from '@/components/sections/FAQ';
import CTA from '@/components/sections/CTA';
import Footer from '@/components/layout/Footer';
import { supabase } from "@/integrations/supabase/client";

export const revalidate = 0; // Disable caching for immediate updates

export const metadata = {
    title: "Merchant Wealth | Redefining Financial Freedom & Legacy",
    description: "Welcome to Merchant Wealth. We provide tailored financial solutions, risk assessment, and strategic investment planning to secure your future.",
    alternates: {
        canonical: 'https://merchant-wealth.com',
    },
};

async function getLatestBlogs() {
    const { data } = await supabase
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
        .limit(4);

    return (data || []).map(blog => ({
        ...blog,
        published_at: blog.published_at || new Date().toISOString()
    }));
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
