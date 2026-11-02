"use client";

import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, ArrowRight, BookOpen, Calendar, TrendingUp } from "lucide-react";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  thumbnail_url?: string | null;
  short_description?: string | null;
  published_at: string;
  author_username: string | null;
}

interface BlogProps {
  posts: BlogPost[];
}

const Blog = ({ posts: blogPosts = [] }: BlogProps) => {
  // Show at most 3 featured posts for a balanced 3-column layout
  const displayedPosts = blogPosts.slice(0, 3);

  return (
    <section id="blog" className="py-20 md:py-28 relative overflow-hidden bg-background">
      {/* Ambient background glows */}
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[350px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <Badge
            variant="outline"
            className="mb-4 gap-1.5 px-3 py-1 text-xs font-semibold bg-emerald-50/70 border-emerald-200 text-emerald-800 shadow-xs"
          >
            <BookOpen className="size-3.5 text-emerald-600" />
            Knowledge Hub
          </Badge>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
            Investment Insights & Education
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Stay ahead with clear market analysis, structured mutual fund frameworks, and practical wealth-building insights written for real investors.
          </p>
        </div>

        {/* 3 Blog Cards in a Row */}
        {displayedPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {displayedPosts.map((post) => (
              <Card
                key={post.id}
                className="group flex flex-col justify-between overflow-hidden border-border/80 bg-card hover:border-emerald-500/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <Link href={`/blog/${post.slug}`} className="flex flex-col h-full">
                  <div>
                    {/* Thumbnail Image Container */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      {post.thumbnail_url ? (
                        <Image
                          src={post.thumbnail_url}
                          alt={post.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted/60 text-muted-foreground">
                          <TrendingUp className="size-8 opacity-30" />
                        </div>
                      )}
                      
                      {/* Date Badge */}
                      <div className="absolute top-3 left-3 z-10">
                        <Badge
                          variant="secondary"
                          className="bg-background/90 text-foreground backdrop-blur-md text-[11px] font-medium shadow-xs border border-border/40"
                        >
                          <Calendar className="size-3 mr-1 text-muted-foreground" />
                          {format(new Date(post.published_at), 'MMM d, yyyy')}
                        </Badge>
                      </div>
                    </div>

                    <CardHeader className="pb-3 pt-5 px-5 sm:px-6">
                      {/* Author Info */}
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                        <div className="size-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                          <User className="size-3" />
                        </div>
                        <span className="text-foreground/80">{post.author_username || 'Hasan Merchant'}</span>
                        <span className="text-muted-foreground/30">•</span>
                        <span className="text-emerald-700 font-medium">AMFI MFD</span>
                      </div>

                      {/* Blog Title */}
                      <CardTitle className="text-lg sm:text-xl font-bold text-foreground leading-snug line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {post.title}
                      </CardTitle>
                    </CardHeader>

                    {/* Excerpt */}
                    <CardContent className="px-5 sm:px-6 pb-4">
                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {post.short_description || "Explore practical insights on mutual funds, financial planning, and disciplined wealth building."}
                      </p>
                    </CardContent>
                  </div>

                  {/* Card Footer with Read Article Link */}
                  <div className="px-5 sm:px-6 pb-5 mt-auto">
                    <Separator className="mb-4" />
                    <CardFooter className="p-0 flex items-center justify-between text-sm font-semibold text-foreground group-hover:text-emerald-600 transition-colors">
                      <span>Read Article</span>
                      <div className="size-8 rounded-md bg-muted/80 group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-all duration-200">
                        <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </CardFooter>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-16 border-dashed border-border/80 bg-muted/20">
            <CardContent className="flex flex-col items-center gap-3">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <BookOpen className="size-6" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">No Articles Published Yet</h3>
              <p className="text-sm text-muted-foreground">Check back soon for new market perspectives and insights.</p>
            </CardContent>
          </Card>
        )}

        {/* View All Articles Action */}
        <div className="text-center mt-12 md:mt-16">
          <Button
            variant="inverse"
            size="lg"
            asChild
            className="gap-2 shadow-xs"
          >
            <Link href="/blog">
              <span>View All Articles</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

      </div>
    </section>
  );
};

export default Blog;
