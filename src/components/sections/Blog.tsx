import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, ArrowRight, BookOpen, TrendingUp } from "lucide-react";
import { format } from 'date-fns';
import Link from "next/link";

// Simplified props interface
interface BlogPost {
  id: string;
  title: string;
  slug: string;
  thumbnail_url?: string;
  short_description?: string;
  published_at: string;
  author_username: string;
}

interface BlogProps {
  posts: BlogPost[];
}

const Blog = ({ posts: blogPosts = [] }: BlogProps) => {
  // Removed internal fetching logic to support RSC data passing


  return (
    <section id="blog" className="py-24 relative overflow-hidden bg-background">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-6 shadow-sm">
            <BookOpen className="w-4 h-4 mr-2" />
            Knowledge Hub
          </div>

          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6">
            Investment Insights & Education
          </h2>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Stay informed with our latest market analysis, investment strategies, and educational content
            designed to help you make better financial decisions.
          </p>
        </div>

        {/* Content Content - Simplified Layout */}
        <div className="grid grid-cols-1 gap-8">
          {blogPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
              {/* Map only first 4 posts for balance */}
              {blogPosts.map((post) => (
                <Card
                  key={post.id}
                  className="group overflow-hidden bg-card/50 backdrop-blur-xl border-border/50 rounded-3xl hover:bg-card/80 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer flex flex-col h-full"
                >
                  <Link href={`/blog/${post.slug}`} className="contents">
                    <div className="aspect-[16/9] w-full overflow-hidden relative">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />
                      <img
                        src={post.thumbnail_url || "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute bottom-4 left-4 z-20">
                        <Badge className="bg-background/90 text-foreground hover:bg-background/100 backdrop-blur-md border-none shadow-sm mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                          {format(new Date(post.published_at), 'MMM d, yyyy')}
                        </Badge>
                      </div>
                    </div>

                    <CardContent className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center space-x-2 text-xs font-medium text-primary mb-3">
                        <User className="w-3 h-3" />
                        <span>{post.author_username || "Merchant Wealth"}</span>
                      </div>

                      <CardTitle className="text-xl font-bold mb-3 leading-snug group-hover:text-primary transition-colors">
                        {post.title}
                      </CardTitle>

                      <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-grow">
                        {post.short_description || "Discover valuable insights about financial planning and investment strategies."}
                      </p>

                      <div className="pt-4 border-t border-border/40 flex items-center justify-between mt-auto">
                        <span className="text-sm font-medium text-primary group-hover:underline decoration-primary/50 underline-offset-4">Read Article</span>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-3xl border border-dashed border-muted-foreground/20">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Articles Yet</h3>
              <p className="text-muted-foreground">Check back soon for our latest insights.</p>
            </div>
          )}

          {/* View All Button */}
          {blogPosts.length > 0 && (
            <div className="text-center mt-12">
              <Button
                size="lg"
                className="rounded-full px-8 bg-background border-2 border-primary/20 text-foreground hover:bg-primary/5 hover:border-primary/50 text-base font-medium shadow-sm transition-all hover:shadow-md"
                asChild
              >
                <Link href="/blog">
                  View All Articles
                  <TrendingUp className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Blog;