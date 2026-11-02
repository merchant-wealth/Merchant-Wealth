"use client";

import { useState, useEffect, useDeferredValue } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { Search, ArrowRight, TrendingUp, Calendar, User, BookOpen, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import Footer from "@/components/layout/Footer";
import CTA from "@/components/sections/CTA";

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
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);

  useEffect(() => {
    fetchPublishedBlogs();
  }, []);

  useEffect(() => {
    if (deferredSearchTerm.trim() === "") {
      setFilteredBlogs(blogs);
    } else {
      const term = deferredSearchTerm.toLowerCase();
      const filtered = blogs.filter(
        (blog) =>
          blog.title.toLowerCase().includes(term) ||
          blog.short_description?.toLowerCase().includes(term)
      );
      setFilteredBlogs(filtered);
    }
  }, [deferredSearchTerm, blogs]);

  const fetchPublishedBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from("blogs")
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
        .eq("is_published", true)
        .order("published_at", { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
      setFilteredBlogs(data || []);
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const featuredBlog = filteredBlogs.length > 0 ? filteredBlogs[0] : null;
  const recentBlogs = filteredBlogs.length > 1 ? filteredBlogs.slice(1, 4) : [];
  const allBlogs = filteredBlogs.length > 4 ? filteredBlogs.slice(4) : [];

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col justify-between">
      <SiteHeader />

      <main className="flex-1">
        {/* ═══════════════════════════════════════════════════
            HERO SECTION
        ═══════════════════════════════════════════════════ */}
        <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden bg-gradient-to-b from-slate-50/70 via-background to-background">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="max-w-3xl mx-auto flex flex-col items-center gap-5">
              <Badge
                variant="outline"
                className="gap-1.5 px-3.5 py-1 text-xs font-semibold bg-emerald-50 border-emerald-200 text-emerald-800 shadow-xs"
              >
                <BookOpen className="size-3.5 text-emerald-600" />
                <span>Merchant Wealth Knowledge Hub</span>
              </Badge>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground leading-[1.12]">
                Insights for{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600">
                  Smarter Wealth
                </span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Objective mutual fund analysis, disciplined SIP structuring frameworks, and transparent investor education by Hasan Merchant (AMFI ARN-347114).
              </p>

              {/* Search Bar */}
              <div className="w-full max-w-md mx-auto pt-2">
                <div className="relative group">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground size-4 group-focus-within:text-emerald-600 transition-colors" />
                  <Input
                    type="text"
                    placeholder="Search articles by title or keyword..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-card h-11 pl-10 pr-4 text-sm text-foreground rounded-xl border border-border/80 focus-visible:ring-emerald-500/20 focus-visible:border-emerald-600 shadow-xs transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════
            FEATURED & RECENT POSTS
        ═══════════════════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 mb-10 pb-4 border-b border-border/60">
            <div>
              <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase mb-1 block">
                Latest Thinking
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                Featured Articles
              </h2>
            </div>
            <p className="text-muted-foreground text-sm max-w-xs hidden md:block">
              Curated perspectives from our AMFI-registered advisory team.
            </p>
          </div>

          {isLoading ? (
            /* Loading Skeletons */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7">
                <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
                <div className="mt-5 space-y-3">
                  <Skeleton className="h-7 w-3/4 rounded-lg" />
                  <Skeleton className="h-5 w-1/2 rounded-lg" />
                  <Skeleton className="h-4 w-1/3 rounded-lg" />
                </div>
              </div>
              <div className="lg:col-span-5 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4 pb-4 border-b border-border/40 last:border-0">
                    <Skeleton className="w-28 h-20 rounded-xl shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-full rounded" />
                      <Skeleton className="h-4 w-4/5 rounded" />
                      <Skeleton className="h-3 w-1/3 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : filteredBlogs.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              
              {/* Featured Main Card (Left) */}
              {featuredBlog && (
                <Card
                  className="lg:col-span-7 group cursor-pointer overflow-hidden border-border/80 bg-card hover:border-emerald-500/40 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                  onClick={() => router.push(`/blog/${featuredBlog.slug}`)}
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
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
                        <div className="w-full h-full flex items-center justify-center bg-muted/60">
                          <TrendingUp className="size-10 text-muted-foreground/30" />
                        </div>
                      )}

                      <div className="absolute top-3 left-3 z-10">
                        <Badge className="bg-emerald-600 text-white font-semibold text-xs shadow-sm">
                          Featured
                        </Badge>
                      </div>
                    </div>

                    <CardHeader className="p-6 pb-3">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                        <div className="size-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-[10px]">
                          MW
                        </div>
                        <span className="text-foreground/80">{featuredBlog.author_username || "Hasan Merchant"}</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span className="text-emerald-700 font-medium">AMFI MFD</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span>
                          {featuredBlog.published_at ? format(new Date(featuredBlog.published_at), "MMM d, yyyy") : ""}
                        </span>
                      </div>

                      <CardTitle className="text-2xl sm:text-3xl font-bold leading-tight text-foreground group-hover:text-emerald-600 transition-colors">
                        {featuredBlog.title}
                      </CardTitle>
                    </CardHeader>

                    {featuredBlog.short_description && (
                      <CardContent className="px-6 pb-4">
                        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed line-clamp-3">
                          {featuredBlog.short_description}
                        </p>
                      </CardContent>
                    )}
                  </div>

                  <div className="px-6 pb-6 mt-auto">
                    <Separator className="mb-4" />
                    <CardFooter className="p-0 flex items-center justify-between text-sm font-semibold text-foreground group-hover:text-emerald-600 transition-colors">
                      <span>Read Full Article</span>
                      <div className="size-8 rounded-md bg-muted/80 group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-all duration-200">
                        <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </CardFooter>
                  </div>
                </Card>
              )}

              {/* Recent Articles Sidebar (Right) */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  {recentBlogs.map((blog, index) => (
                    <div
                      key={blog.id}
                      className="group flex gap-4 items-start cursor-pointer p-3 rounded-xl border border-transparent hover:border-border/80 hover:bg-muted/40 transition-all duration-200"
                      onClick={() => router.push(`/blog/${blog.slug}`)}
                    >
                      <div className="relative w-28 h-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {blog.thumbnail_url ? (
                          <Image
                            src={blog.thumbnail_url}
                            alt={blog.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="120px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted/60">
                            <TrendingUp className="size-5 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-center gap-1.5">
                        <h4 className="text-sm font-bold leading-snug text-foreground group-hover:text-emerald-600 transition-colors line-clamp-2">
                          {blog.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="size-3 shrink-0" />
                          <span>
                            {blog.published_at ? format(new Date(blog.published_at), "MMM d, yyyy") : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredBlogs.length > 4 && (
                  <div className="pt-2">
                    <Button
                      variant="inverse"
                      className="w-full gap-2 shadow-xs"
                      onClick={() => {
                        const el = document.getElementById("all-articles");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <span>Browse All Articles</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Empty State */
            <Card className="text-center py-20 border-dashed border-border/80 bg-muted/20">
              <CardContent className="flex flex-col items-center gap-3">
                <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                  <Search className="size-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No Results Found</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  We couldn't find any articles matching "<span className="text-foreground font-medium">{searchTerm}</span>".
                </p>
                <Button variant="outline" size="sm" onClick={() => setSearchTerm("")} className="mt-2">
                  Clear Search
                </Button>
              </CardContent>
            </Card>
          )}
        </section>

        {/* ═══════════════════════════════════════════════════
            ALL ARTICLES GRID (3 Columns in a Row)
        ═══════════════════════════════════════════════════ */}
        {!isLoading && allBlogs.length > 0 && (
          <section id="all-articles" className="border-t border-border/50 bg-slate-50/50 py-16 md:py-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 mb-10 pb-4 border-b border-border/60">
                <div>
                  <span className="text-xs font-semibold text-emerald-700 tracking-wider uppercase mb-1 block">
                    Archive & Library
                  </span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                    All Articles
                  </h2>
                </div>
                <p className="text-muted-foreground text-sm max-w-xs hidden md:block">
                  Complete collection of investment insights and educational notes.
                </p>
              </div>

              {/* 3 Columns in a Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {allBlogs.map((blog) => (
                  <Card
                    key={blog.id}
                    className="group flex flex-col justify-between overflow-hidden border-border/80 bg-card hover:border-emerald-500/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                    onClick={() => router.push(`/blog/${blog.slug}`)}
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                        {blog.thumbnail_url ? (
                          <Image
                            src={blog.thumbnail_url}
                            alt={blog.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted/60">
                            <TrendingUp className="size-8 text-muted-foreground/30" />
                          </div>
                        )}

                        <div className="absolute top-3 left-3 z-10">
                          <Badge
                            variant="secondary"
                            className="bg-background/90 text-foreground backdrop-blur-md text-[11px] font-medium shadow-xs border border-border/40"
                          >
                            <Calendar className="size-3 mr-1 text-muted-foreground" />
                            {blog.published_at ? format(new Date(blog.published_at), "MMM d, yyyy") : "Recent"}
                          </Badge>
                        </div>
                      </div>

                      <CardHeader className="p-5 pb-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1.5">
                          <div className="size-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                            <User className="size-3" />
                          </div>
                          <span className="text-foreground/80">{blog.author_username || "Hasan Merchant"}</span>
                          <span className="text-muted-foreground/30">•</span>
                          <span className="text-emerald-700 font-medium">AMFI MFD</span>
                        </div>

                        <CardTitle className="text-lg sm:text-xl font-bold leading-snug text-foreground group-hover:text-emerald-600 transition-colors line-clamp-2">
                          {blog.title}
                        </CardTitle>
                      </CardHeader>

                      {blog.short_description && (
                        <CardContent className="px-5 pb-4">
                          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                            {blog.short_description}
                          </p>
                        </CardContent>
                      )}
                    </div>

                    <div className="px-5 pb-5 mt-auto">
                      <Separator className="mb-4" />
                      <CardFooter className="p-0 flex items-center justify-between text-sm font-semibold text-foreground group-hover:text-emerald-600 transition-colors">
                        <span>Read Article</span>
                        <div className="size-8 rounded-md bg-muted/80 group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-all duration-200">
                          <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </CardFooter>
                    </div>
                  </Card>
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
