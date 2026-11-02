'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
    Plus,
    Edit3,
    Trash2,
    Eye,
    ExternalLink,
    Search,
    BookOpen,
    Clock,
    CheckCircle2,
    Calendar,
    Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

interface Blog {
    id: string;
    title: string;
    slug: string;
    thumbnail_url?: string;
    short_description?: string;
    content: string;
    is_published: boolean;
    view_count?: number;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    created_at: string;
    updated_at: string;
    published_at?: string;
    author_username: string;
}

const BlogManager = () => {
    const router = useRouter();
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
    const { toast } = useToast();

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('blogs')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;

            setBlogs((data as Blog[]) || []);
        } catch (error: any) {
            console.error('Error fetching blogs:', error);
            toast({
                title: 'Error',
                description: 'Failed to fetch blogs: ' + error.message,
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (blogId: string, title: string) => {
        if (!confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) return;

        try {
            const { error } = await supabase
                .from('blogs')
                .delete()
                .eq('id', blogId);

            if (error) throw error;

            toast({ title: 'Success', description: 'Blog post deleted successfully' });
            fetchBlogs();
        } catch (error: any) {
            console.error('Error deleting blog:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to delete blog post',
                variant: 'destructive',
            });
        }
    };

    const filteredBlogs = useMemo(() => {
        return blogs.filter((b) => {
            const matchesSearch =
                b.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                b.author_username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                b.slug?.toLowerCase().includes(searchQuery.toLowerCase());

            if (!matchesSearch) return false;

            if (statusFilter === 'published') return b.is_published;
            if (statusFilter === 'draft') return !b.is_published;
            return true;
        });
    }, [blogs, searchQuery, statusFilter]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">Blog Management</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Create, edit, and organize wealth insights published on your website.
                    </p>
                </div>
                <Button
                    onClick={() => router.push('/admin/blogs/new')}
                    className="flex items-center space-x-2 rounded-xl h-10 px-4 shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    <span>Create New Post</span>
                </Button>
            </div>

            {/* Main Table Card */}
            <Card className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm">
                <CardHeader className="pb-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-base font-semibold">Published Articles & Drafts</CardTitle>
                            <Badge variant="outline" className="text-[11px] font-medium">
                                {blogs.length} Total
                            </Badge>
                        </div>

                        {/* Search & Filter Controls */}
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                                <Input
                                    placeholder="Search by title, author..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-8 h-8 text-xs rounded-lg border-border/80"
                                />
                            </div>

                            <div className="inline-flex items-center rounded-lg border border-border bg-muted/30 p-0.5 text-xs">
                                <button
                                    onClick={() => setStatusFilter('all')}
                                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                                        statusFilter === 'all'
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    All ({blogs.length})
                                </button>
                                <button
                                    onClick={() => setStatusFilter('published')}
                                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                                        statusFilter === 'published'
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    Published ({blogs.filter((b) => b.is_published).length})
                                </button>
                                <button
                                    onClick={() => setStatusFilter('draft')}
                                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                                        statusFilter === 'draft'
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    Drafts ({blogs.filter((b) => !b.is_published).length})
                                </button>
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                                <tr>
                                    <th className="px-5 py-3">Article Title</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Reads</th>
                                    <th className="px-4 py-3">Author</th>
                                    <th className="px-4 py-3">Created Date</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {isLoading && blogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center gap-2">
                                                <Loader2 className="size-6 animate-spin text-primary" />
                                                <span className="text-xs text-muted-foreground">Loading blog library...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredBlogs.length > 0 ? (
                                    filteredBlogs.map((blog) => (
                                        <tr key={blog.id} className="hover:bg-muted/30 transition-colors">
                                            {/* Title & Preview */}
                                            <td className="px-5 py-3.5 font-medium text-foreground max-w-sm">
                                                <div className="flex items-center gap-3">
                                                    {blog.thumbnail_url ? (
                                                        <img
                                                            src={blog.thumbnail_url}
                                                            alt=""
                                                            className="size-9 rounded-lg object-cover border border-border/70 shrink-0"
                                                            onError={(e) => (e.currentTarget.style.display = 'none')}
                                                        />
                                                    ) : (
                                                        <div className="size-9 rounded-lg bg-muted flex items-center justify-center border border-border/70 shrink-0">
                                                            <BookOpen className="size-4 text-muted-foreground/60" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <span
                                                            onClick={() => router.push(`/admin/blogs/${blog.id}`)}
                                                            className="font-semibold text-foreground hover:text-primary transition-colors cursor-pointer line-clamp-1"
                                                        >
                                                            {blog.title}
                                                        </span>
                                                        <p className="text-[11px] text-muted-foreground font-mono truncate">
                                                            /blog/{blog.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Status Badge */}
                                            <td className="px-4 py-3.5">
                                                {blog.is_published ? (
                                                    <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px] gap-1 font-medium">
                                                        <CheckCircle2 className="size-3" />
                                                        Published
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" className="text-[10px] gap-1 text-amber-500 border-amber-500/30 font-medium">
                                                        <Clock className="size-3" />
                                                        Draft
                                                    </Badge>
                                                )}
                                            </td>

                                            {/* Reads */}
                                            <td className="px-4 py-3.5 font-medium text-foreground">
                                                {Number(blog.view_count || 0).toLocaleString()} views
                                            </td>

                                            {/* Author */}
                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {blog.author_username || 'Hasan Merchant'}
                                            </td>

                                            {/* Created */}
                                            <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                                                {blog.created_at ? format(new Date(blog.created_at), 'MMM d, yyyy') : '-'}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="flex items-center justify-end space-x-1">
                                                    {blog.slug && (
                                                        <Link href={`/blog/${blog.slug}`} target="_blank">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                                                                title="View Public Post"
                                                            >
                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </Link>
                                                    )}
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                                                        title="Edit Post"
                                                        onClick={() => router.push(`/admin/blogs/${blog.id}`)}
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                                                        title="Delete Post"
                                                        onClick={() => handleDelete(blog.id, blog.title)}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                                            No blog posts match your filter.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default BlogManager;
