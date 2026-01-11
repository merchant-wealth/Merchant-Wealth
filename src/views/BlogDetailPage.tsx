import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, User, Clock } from 'lucide-react';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';

interface Blog {
  id: string;
  title: string;
  content: string;
  thumbnail_url?: string | null;
  short_description?: string | null;
  published_at: string | null;
  author_username: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
}

const BlogDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchBlog();
    }
  }, [slug]);

  const fetchBlog = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single();

      if (error) throw error;
      setBlog(data);
    } catch (error) {
      console.error('Error fetching blog:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center py-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">Blog post not found</h2>
            <p className="text-muted-foreground mb-8">
              The article you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => router.push('/blog')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <article className="container mx-auto px-4 py-16">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/blog')}
          className="mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Blog
        </Button>

        {/* Article Header */}
        <div className="max-w-4xl mx-auto mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            {blog.title}
          </h1>

          {blog.short_description && (
            <p className="text-xl text-muted-foreground mb-6">
              {blog.short_description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>{blog.author_username}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>{blog.published_at ? format(new Date(blog.published_at), 'MMMM d, yyyy') : 'Unpublished'}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>{Math.ceil(blog.content.split(' ').length / 200)} min read</span>
            </div>
          </div>
        </div>

        {/* Featured Image */}
        {blog.thumbnail_url && (
          <div className="max-w-4xl mx-auto mb-12">
            <img
              src={blog.thumbnail_url}
              alt={blog.title}
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </div>
        )}

        {/* Article Content */}
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-8 md:p-12">
            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </CardContent>
        </Card>

        {/* Back Button Bottom */}
        <div className="max-w-4xl mx-auto mt-12">
          <Button
            variant="outline"
            onClick={() => router.push('/blog')}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All Articles
          </Button>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogDetailPage;
