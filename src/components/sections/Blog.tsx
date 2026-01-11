import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, User, ArrowRight, BookOpen, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from 'date-fns';

interface BlogProps {
  onNewsletterClick: () => void;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  thumbnail_url?: string;
  short_description?: string;
  published_at: string;
  author_username: string;
}

const Blog = ({ onNewsletterClick }: BlogProps) => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLatestBlogs();
  }, []);

  const fetchLatestBlogs = async () => {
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
        .limit(6);

      if (error) throw error;
      setBlogPosts(data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="blog" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-6">
            <BookOpen className="w-4 h-4 mr-2" />
            Knowledge Hub
          </div>
          
          <h2 className="text-3xl md:text-5xl font-poppins font-bold text-primary mb-6">
            Investment Insights & Education
          </h2>
          
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Stay informed with our latest market analysis, investment strategies, and educational content 
            designed to help you make better financial decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories Sidebar */}
          <div className="lg:col-span-1">
            <Card className="bg-card/80 backdrop-blur-sm border-border/50 sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg font-poppins font-bold text-primary">
                  Latest Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Stay updated with our latest market analysis and investment guidance.
                </p>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => window.location.href = '/blog'}
                >
                  View All Articles
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Blog Content */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : blogPosts.length > 0 ? (
              <>
                {/* Featured Post */}
                {blogPosts[0] && (
                  <Card 
                    className="mb-8 overflow-hidden bg-card/80 backdrop-blur-sm border-border/50 card-hover cursor-pointer"
                    onClick={() => window.location.href = `/blog/${blogPosts[0].slug}`}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2">
                      <div className="aspect-video md:aspect-square overflow-hidden">
                        <img 
                          src={blogPosts[0].thumbnail_url || "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"} 
                          alt={blogPosts[0].title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 flex flex-col justify-between">
                        <div>
                          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
                            Featured
                          </Badge>
                          
                          <h3 className="text-xl md:text-2xl font-poppins font-bold text-primary mb-3 leading-tight">
                            {blogPosts[0].title}
                          </h3>
                          
                          <p className="text-muted-foreground mb-4 line-clamp-3">
                            {blogPosts[0].short_description || "Read our latest insights on investment strategies and market analysis."}
                          </p>
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4" />
                              <span>{blogPosts[0].author_username || "Merchant Wealth"}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{format(new Date(blogPosts[0].published_at), 'MMM d, yyyy')}</span>
                            </div>
                          </div>
                          
                          <Button 
                            className="bg-secondary hover:bg-secondary-light text-secondary-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.href = `/blog/${blogPosts[0].slug}`;
                            }}
                          >
                            Read Full Article
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Regular Posts Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {blogPosts.slice(1, 5).map((post) => (
                    <Card 
                      key={post.id} 
                      className="overflow-hidden bg-card/80 backdrop-blur-sm border-border/50 card-hover cursor-pointer"
                      onClick={() => window.location.href = `/blog/${post.slug}`}
                    >
                      <div className="aspect-video overflow-hidden">
                        <img 
                          src={post.thumbnail_url || "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"} 
                          alt={post.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-lg font-poppins font-bold text-primary mb-2 leading-tight line-clamp-2">
                          {post.title}
                        </h3>
                        
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {post.short_description || "Discover valuable insights about financial planning and investment strategies."}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                          <div className="flex items-center space-x-2">
                            <User className="w-3 h-3" />
                            <span>{post.author_username || "Merchant Wealth"}</span>
                          </div>
                          <span>{format(new Date(post.published_at), 'MMM d')}</span>
                        </div>
                        
                        <Button 
                          variant="ghost" 
                          className="w-full justify-between hover:text-secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.location.href = `/blog/${post.slug}`;
                          }}
                        >
                          Read More
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-2xl font-semibold text-foreground mb-4">
                  No Articles Yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Check back soon for our latest insights and market analysis.
                </p>
              </div>
            )}

            {/* View More Button */}
            {blogPosts.length > 0 && (
              <div className="text-center mt-12">
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  onClick={() => window.location.href = '/blog'}
                >
                  View All Articles
                  <TrendingUp className="ml-2 w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Blog;