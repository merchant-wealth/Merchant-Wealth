"use client";

import { useState, useEffect } from 'react';
import Image from "next/image";
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, User, Clock, ChevronRight } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import Footer from '@/components/layout/Footer';
import StickyShareButtons from '@/components/blog/StickyShareButtons';
import { Badge } from '@/components/ui/badge';
import ViewTracker from '@/components/blog/ViewTracker';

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
  slug: string;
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
        <SiteHeader />
        <div className="container mx-auto px-4 py-24">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <SiteHeader />
        <div className="flex-1 container mx-auto px-4 py-24 flex items-center justify-center">
          <div className="text-center max-w-lg">
            <h2 className="text-3xl font-bold text-foreground mb-4">Article Not Found</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              The article you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => router.push('/blog')} size="lg">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Blog
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-teal-500/30">
      <SiteHeader />

      {/* Sticky Share Buttons */}
      <StickyShareButtons
        url={typeof window !== 'undefined' ? window.location.href : ''}
        title={blog.title}
      />

      <ViewTracker blogId={blog.id} />

      <article className="pt-24 pb-16">
        {/* Hero Section Container */}
        <div className="container mx-auto px-4">

          {/* Breadcrumb / Back Navigation */}
          <div className="max-w-4xl mx-auto mb-8 flex items-center gap-2 text-sm text-muted-foreground">
            <span className="hover:text-primary cursor-pointer" onClick={() => router.push('/blog')}>Blog</span>
            <ChevronRight className="h-4 w-4" />
            <span className="truncate max-w-[200px]">{blog.title}</span>
          </div>

          {/* Article Header */}
          <div className="max-w-4xl mx-auto mb-10 text-center md:text-left">
            <Badge variant="secondary" className="mb-4 bg-teal-500/10 text-teal-600 hover:bg-teal-500/20 border-teal-200">
              Latest Insight
            </Badge>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight mb-6 leading-tight">
              {blog.title}
            </h1>

            {blog.short_description && (
              <p className="text-xl md:text-2xl text-slate-600 mb-8 leading-relaxed font-light">
                {blog.short_description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm text-slate-500 border-t border-b border-slate-100 py-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                  <User className="h-4 w-4 text-slate-600" />
                </div>
                <span className="font-medium text-slate-700">Hasan Merchant</span>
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

          {/* Featured Image - Wide and Cinematic */}
          {blog.thumbnail_url && (
            <div className="max-w-5xl mx-auto mb-16 relative group aspect-video rounded-3xl overflow-hidden shadow-2xl border border-slate-200/50">
              <div className="absolute inset-0 bg-teal-500/20 blur-2xl rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10"></div>
              <Image
                src={blog.thumbnail_url}
                alt={blog.title}
                fill
                className="object-cover"
                sizes="(max-width: 1200px) 100vw, 1200px"
                priority
              />
            </div>
          )}

          {/* Article Content */}
          <div className="max-w-3xl mx-auto">
            <div
              className="prose prose-lg prose-slate max-w-none 
                    prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-900 
                    prose-p:text-slate-600 prose-p:leading-8 
                    prose-a:text-teal-600 prose-a:no-underline hover:prose-a:underline
                    prose-img:rounded-xl prose-img:shadow-lg
                    prose-blockquote:border-l-teal-500 prose-blockquote:bg-slate-50 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-lg prose-blockquote:not-italic"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </div>

          {/* Post-Article Section */}
          <div className="max-w-3xl mx-auto mt-16 pt-12 border-t border-slate-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <Button
                variant="outline"
                onClick={() => router.push('/blog')}
                className="group"
              >
                <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Back to Articles
              </Button>

              <div className="text-slate-500 text-sm italic">
                Share this article to help others grow.
              </div>
            </div>
          </div>

        </div>
      </article>

      <Footer />
    </div>
  );
};

export default BlogDetailPage;
