"use client";

import { useState, useEffect, useDeferredValue } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Search, ArrowRight, TrendingUp, Calendar, User } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';
import CTA from '@/components/sections/CTA';
import { Skeleton } from '@/components/ui/skeleton';
import Image from "next/image";

interface Blog {
  id: string;
  title: string;
  slug: string;
  thumbnail_url?: string | null;
  short_description?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  published_at: string | null;
  author_username: string | null;
}

const BlogPage = () => {
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);

  useEffect(() => {
    fetchPublishedBlogs();
  }, []);

  useEffect(() => {
    if (deferredSearchTerm.trim() === '') {
      setFilteredBlogs(blogs);
    } else {
      const filtered = blogs.filter(blog =>
        blog.title.toLowerCase().includes(deferredSearchTerm.toLowerCase()) ||
        blog.short_description?.toLowerCase().includes(deferredSearchTerm.toLowerCase())
      );
      setFilteredBlogs(filtered);
    }
  }, [deferredSearchTerm, blogs]);

  const fetchPublishedBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select(`
          id,
          title,
          slug,
          thumbnail_url,
          short_description,
          meta_title,
          meta_description,
          published_at,
          author_username
        `)
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
      setFilteredBlogs(data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const featuredBlog = filteredBlogs.length > 0 ? filteredBlogs[0] : null;
  const recentBlogs = filteredBlogs.length > 1 ? filteredBlogs.slice(1, 4) : [];
  const allBlogs = filteredBlogs.length > 4 ? filteredBlogs.slice(4) : [];

  return (
    <div className="min-h-screen bg-background font-sans">
      <SiteHeader />

      <main>

        {/* ═══════════════════════════════════════════════════
            HERO SECTION — Clean, elegant, light
        ═══════════════════════════════════════════════════ */}
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
          {/* Soft background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] via-background to-background" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-secondary/[0.06] rounded-full blur-[120px]" />

          <div className="container mx-auto px-6 relative z-10 text-center">
            <div className="max-w-3xl mx-auto space-y-6">
              <Badge variant="outline" className="border-secondary/30 bg-secondary/5 text-secondary px-4 py-1.5 uppercase tracking-[0.15em] text-xs font-medium">
                Merchant Wealth Blog
              </Badge>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
                Insights for{' '}
                <span className="text-secondary">
                  Smarter Wealth
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Expert analysis on global markets, strategic asset allocation, and preserving your legacy.
              </p>

              {/* Search Bar */}
              <div className="flex items-center max-w-lg mx-auto mt-8 w-full">
                <div className="relative w-full group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5 group-focus-within:text-secondary transition-colors duration-300" />
                  <Input
                    id="search-input"
                    type="text"
                    placeholder="Search articles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-card rounded-full h-14 pl-12 pr-5 text-base text-foreground placeholder:text-muted-foreground/60 border border-border hover:border-secondary/40 focus-visible:ring-2 focus-visible:ring-secondary/30 focus-visible:border-secondary/50 transition-all duration-300 shadow-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
            FEATURED + RECENT SECTION
        ═══════════════════════════════════════════════════ */}
        <div className="container mx-auto px-6 pb-20 max-w-[1300px]">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12 border-b border-border/50 pb-6">
            <div>
              <span className="text-xs font-semibold text-secondary tracking-[0.15em] uppercase mb-2 block">
                Latest Thinking
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                Featured Articles
              </h2>
            </div>
            <p className="text-muted-foreground text-sm max-w-xs hidden md:block">
              Curated insights from our investment committee and research team.
            </p>
          </div>

          {isLoading ? (
            /* ── Loading Skeletons ── */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <div className="mt-5 space-y-3">
                  <Skeleton className="h-7 w-3/4 rounded-lg" />
                  <Skeleton className="h-5 w-1/2 rounded-lg" />
                  <Skeleton className="h-4 w-1/3 rounded-lg" />
                </div>
              </div>
              <div className="lg:col-span-5 space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-4 pb-6 border-b border-border/30 last:border-0">
                    <Skeleton className="w-32 h-22 rounded-xl shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-full rounded" />
                      <Skeleton className="h-5 w-4/5 rounded" />
                      <Skeleton className="h-3 w-1/3 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : filteredBlogs.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">

              {/* ── Featured Card (Left) ── */}
              {featuredBlog && (
                <div
                  className="lg:col-span-7 group cursor-pointer"
                  onClick={() => router.push(`/blog/${featuredBlog.slug}`)}
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-muted shadow-sm">
                    {featuredBlog.thumbnail_url ? (
                      <Image
                        src={featuredBlog.thumbnail_url}
                        alt={featuredBlog.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 800px"
                        priority
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-secondary/5 to-primary/5 flex items-center justify-center">
                        <TrendingUp className="w-14 h-14 text-muted-foreground/15" />
                      </div>
                    )}

                    {/* Badge overlay */}
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary/90 border-none px-3 py-1 text-xs font-semibold shadow-md">
                        Featured
                      </Badge>
                    </div>
                  </div>

                  {/* Text below image */}
                  <div className="mt-6 space-y-3">
                    <h3 className="text-2xl md:text-3xl font-bold leading-tight text-foreground group-hover:text-secondary transition-colors duration-300">
                      {featuredBlog.title}
                    </h3>
                    {featuredBlog.short_description && (
                      <p className="text-muted-foreground text-base leading-relaxed line-clamp-2 max-w-2xl">
                        {featuredBlog.short_description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
                        MW
                      </div>
                      <div className="text-sm">
                        <span className="font-medium text-foreground">
                          Hasan Merchant
                        </span>
                        <span className="text-muted-foreground mx-2">·</span>
                        <span className="text-muted-foreground">
                          {featuredBlog.published_at
                            ? format(new Date(featuredBlog.published_at), 'MMM d, yyyy')
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Recent Articles Sidebar (Right) ── */}
              <div className="lg:col-span-5 flex flex-col">
                {recentBlogs.map((blog, index) => (
                  <div
                    key={blog.id}
                    className={`group flex gap-4 items-start cursor-pointer py-5 hover:bg-muted/40 px-3 -mx-3 rounded-xl transition-all duration-200 ${index < recentBlogs.length - 1 ? 'border-b border-border/40' : ''
                      }`}
                    onClick={() => router.push(`/blog/${blog.slug}`)}
                  >
                    {/* Thumbnail */}
                    <div className="relative w-28 h-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {blog.thumbnail_url ? (
                        <Image
                          src={blog.thumbnail_url}
                          alt={blog.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                          sizes="150px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary/5 to-primary/5">
                          <TrendingUp className="w-5 h-5 text-muted-foreground/20" />
                        </div>
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h4 className="text-sm font-bold leading-snug text-foreground group-hover:text-secondary transition-colors duration-200 line-clamp-2">
                        {blog.title}
                      </h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span>
                          {blog.published_at
                            ? format(new Date(blog.published_at), 'MMM d, yyyy')
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* View All Articles link */}
                {filteredBlogs.length > 4 && (
                  <div className="pt-4 mt-2">
                    <Button
                      variant="outline"
                      className="w-full h-12 text-sm border-border hover:border-secondary/40 text-foreground hover:text-secondary transition-all duration-200 rounded-xl font-medium"
                      onClick={() => {
                        const el = document.getElementById('all-articles');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      View All Articles
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ── Empty State ── */
            <div className="text-center py-28">
              <div className="w-16 h-16 mx-auto mb-5 rounded-xl bg-muted flex items-center justify-center">
                <Search className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No results found
              </h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto text-sm">
                We couldn't find anything matching "<span className="text-foreground font-medium">{searchTerm}</span>".
              </p>
              <Button
                variant="outline"
                onClick={() => setSearchTerm('')}
                className="rounded-full px-6 text-sm"
              >
                Clear Search
              </Button>
            </div>
          )}
        </div>

        {/* ═══════════════════════════════════════════════════
            ALL ARTICLES GRID
        ═══════════════════════════════════════════════════ */}
        {!isLoading && allBlogs.length > 0 && (
          <section id="all-articles" className="border-t border-border/40 bg-muted/20">
            <div className="container mx-auto px-6 py-20 max-w-[1300px]">
              {/* Section Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
                <div>
                  <span className="text-xs font-semibold text-secondary tracking-[0.15em] uppercase mb-2 block">
                    Archive
                  </span>
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                    All Articles
                  </h2>
                </div>
                <p className="text-muted-foreground text-sm max-w-xs hidden md:block">
                  Browse our complete collection of insights and analysis.
                </p>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allBlogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="group bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-secondary/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col"
                    onClick={() => router.push(`/blog/${blog.slug}`)}
                  >
                    {/* Image */}
                    <div className="relative aspect-[16/10] overflow-hidden">
                      {blog.thumbnail_url ? (
                        <Image
                          src={blog.thumbnail_url}
                          alt={blog.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-secondary/5 to-primary/5 flex items-center justify-center">
                          <TrendingUp className="w-8 h-8 text-muted-foreground/15" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 flex flex-col flex-1">
                      {/* Author */}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2.5">
                        <User className="w-3 h-3" />
                        <span>Hasan Merchant</span>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-bold text-foreground leading-snug mb-2.5 group-hover:text-secondary transition-colors duration-200 line-clamp-2">
                        {blog.title}
                      </h3>

                      {/* Description */}
                      {blog.short_description && (
                        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
                          {blog.short_description}
                        </p>
                      )}

                      {/* Footer */}
                      <div className="pt-3 border-t border-border/30 flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {blog.published_at
                              ? format(new Date(blog.published_at), 'MMM d, yyyy')
                              : 'Draft'}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1">
                          Read <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      <CTA />
      <Footer />
    </div>
  );
};

export default BlogPage;