'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
    RefreshCw,
    Image as ImageIcon,
    ArrowLeft,
    Save,
    Sparkles,
    Upload,
    Globe,
    CheckCircle2,
    Eye,
    X,
    ExternalLink,
    HelpCircle,
} from 'lucide-react';
import RichTextEditor from '@/components/ui/rich-text-editor';
import { useRouter } from 'next/navigation';
import AIBlogWriter from './AIBlogWriter';
import { useAuth } from '@/contexts/AuthContext';

interface Blog {
    id: string;
    title: string;
    slug: string;
    thumbnail_url?: string;
    short_description?: string;
    content: string;
    is_published: boolean;
    meta_title?: string;
    meta_description?: string;
    meta_keywords?: string;
    author_username: string;
}

interface BlogEditorProps {
    initialData?: Blog | null;
}

const BlogEditor = ({ initialData }: BlogEditorProps) => {
    const router = useRouter();
    const { toast } = useToast();
    const { user, profile } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        slug: initialData?.slug || '',
        short_description: initialData?.short_description || '',
        content: initialData?.content || '',
        thumbnail_url: initialData?.thumbnail_url || '',
        is_published: initialData?.is_published || false,
        meta_title: initialData?.meta_title || '',
        meta_description: initialData?.meta_description || '',
        meta_keywords: initialData?.meta_keywords || '',
    });

    const [isAIWriterOpen, setIsAIWriterOpen] = useState(false);

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setFormData((prev) => ({
            ...prev,
            title,
            slug: !initialData ? generateSlug(title) : prev.slug,
        }));
    };

    const handleAIApply = (data: any) => {
        setFormData((prev) => ({
            ...prev,
            title: data.title || prev.title,
            slug: data.slug || prev.slug,
            short_description: data.short_description || prev.short_description,
            content: data.content || prev.content,
            meta_title: data.meta_title || prev.meta_title,
            meta_description: data.meta_description || prev.meta_description,
            meta_keywords: data.meta_keywords || prev.meta_keywords,
            thumbnail_url: data.thumbnail_url || prev.thumbnail_url,
        }));

        toast({
            title: 'AI Draft Applied',
            description: 'Structured content populated. Review and fine-tune before publishing.',
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            toast({
                title: 'Title required',
                description: 'Please provide a title for your blog post.',
                variant: 'destructive',
            });
            return;
        }

        setIsLoading(true);

        try {
            const blogData = {
                title: formData.title,
                slug: formData.slug || generateSlug(formData.title),
                short_description: formData.short_description,
                content: formData.content,
                thumbnail_url: formData.thumbnail_url,
                is_published: formData.is_published,
                meta_title: formData.meta_title || formData.title.slice(0, 60),
                meta_description: formData.meta_description || formData.short_description.slice(0, 160),
                meta_keywords: formData.meta_keywords,
                author_username: profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Admin',
                published_at: formData.is_published ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            };

            let error;
            if (initialData) {
                const { error: updateError } = await supabase
                    .from('blogs')
                    .update(blogData)
                    .eq('id', initialData.id);
                error = updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('blogs')
                    .insert([blogData]);
                error = insertError;
            }

            if (error) throw error;

            toast({
                title: 'Success',
                description: `Blog post ${initialData ? 'updated' : 'published'} successfully.`,
            });

            router.push('/admin?tab=blogs');
        } catch (error: any) {
            console.error('Save error:', error);
            toast({
                title: 'Error saving blog post',
                description: error.message || 'An unexpected error occurred.',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            {/* Top Action Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/70">
                <div className="flex items-center space-x-3">
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-xl size-10 shrink-0 border-border/80"
                        onClick={() => router.push('/admin?tab=blogs')}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                                {initialData ? 'Edit Blog Post' : 'Create New Blog Post'}
                            </h1>
                            <Badge
                                variant={formData.is_published ? 'default' : 'secondary'}
                                className="text-[11px] font-medium"
                            >
                                {formData.is_published ? 'Public' : 'Draft'}
                            </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Author: <span className="font-medium text-foreground">{profile?.full_name || 'Hasan Merchant'}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5">
                    {/* Write with AI button */}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2 border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 font-medium rounded-xl h-9 transition-all"
                        onClick={() => setIsAIWriterOpen(true)}
                    >
                        <Sparkles className="h-4 w-4 text-purple-500 animate-pulse" />
                        <span>Write with AI</span>
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/admin?tab=blogs')}
                        className="rounded-xl h-9 text-xs"
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        size="sm"
                        className="rounded-xl h-9 min-w-[110px] gap-1.5 font-medium shadow-sm"
                    >
                        {isLoading ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Save className="h-3.5 w-3.5" />
                        )}
                        <span>{initialData ? 'Update Post' : formData.is_published ? 'Publish Now' : 'Save Draft'}</span>
                    </Button>
                </div>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Cols: Main Editor Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-base font-semibold">Post Details</CardTitle>
                            <CardDescription className="text-xs">
                                Enter the main headline, custom URL slug, and article content.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {/* Title */}
                            <div className="space-y-1.5">
                                <Label htmlFor="title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Post Title
                                </Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={handleTitleChange}
                                    placeholder="Enter a compelling title (e.g. Why SIPs Beat Market Timing)..."
                                    className="text-base sm:text-lg font-semibold rounded-xl border-border/80 h-12"
                                />
                            </div>

                            {/* Slug */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="slug" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        URL Slug
                                    </Label>
                                    <span className="text-[11px] text-muted-foreground">
                                        Permalink: /blog/{formData.slug || 'your-slug'}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                                        placeholder="custom-article-slug"
                                        className="font-mono text-xs rounded-xl bg-muted/30 border-border/80 h-10"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="h-10 w-10 shrink-0 rounded-xl"
                                        title="Regenerate slug from title"
                                        onClick={() => setFormData((prev) => ({ ...prev, slug: generateSlug(prev.title) }))}
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Rich Text Editor */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Article Content
                                </Label>
                                <RichTextEditor
                                    value={formData.content}
                                    onChange={(value) => setFormData((prev) => ({ ...prev, content: value }))}
                                />
                            </div>

                            {/* Short Description */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Excerpt / Short Summary
                                    </Label>
                                    <span className="text-[11px] text-muted-foreground">
                                        {formData.short_description.length} / 200 chars
                                    </span>
                                </div>
                                <Textarea
                                    value={formData.short_description}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, short_description: e.target.value }))}
                                    placeholder="Write a 1-2 sentence teaser for blog index cards and social previews..."
                                    rows={3}
                                    className="text-xs rounded-xl border-border/80 resize-none"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Col: Publishing, Featured Image, SEO */}
                <div className="space-y-6">
                    {/* 1. Publishing Status */}
                    <Card className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold">Publishing Status</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between border border-border/70 p-3 rounded-xl bg-muted/20">
                                <div className="space-y-0.5">
                                    <Label className="text-xs font-medium text-foreground">Live Visibility</Label>
                                    <p className="text-[11px] text-muted-foreground">
                                        {formData.is_published ? 'Visible to public readers' : 'Saved as private draft'}
                                    </p>
                                </div>
                                <Switch
                                    checked={formData.is_published}
                                    onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_published: checked }))}
                                />
                            </div>

                            {initialData && formData.slug && (
                                <a
                                    href={`/blog/${formData.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-1.5 text-xs text-primary hover:underline pt-1"
                                >
                                    <span>Preview live article</span>
                                    <ExternalLink className="size-3" />
                                </a>
                            )}
                        </CardContent>
                    </Card>

                    {/* 2. Featured Image */}
                    <Card className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold">Featured Thumbnail</CardTitle>
                            <CardDescription className="text-xs">
                                Upload a banner or paste a direct image URL.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex gap-2">
                                <Input
                                    placeholder="https://images.unsplash.com/..."
                                    value={formData.thumbnail_url}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, thumbnail_url: e.target.value }))}
                                    className="text-xs rounded-xl border-border/80 h-9"
                                />
                                <div className="relative">
                                    <input
                                        type="file"
                                        id="image-upload"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;

                                            setIsUploading(true);
                                            try {
                                                const fileExt = file.name.split('.').pop();
                                                const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                                                const filePath = `${fileName}`;

                                                const { error: uploadError } = await supabase.storage
                                                    .from('blog_images')
                                                    .upload(filePath, file);

                                                if (uploadError) throw uploadError;

                                                const {
                                                    data: { publicUrl },
                                                } = supabase.storage.from('blog_images').getPublicUrl(filePath);

                                                setFormData((prev) => ({ ...prev, thumbnail_url: publicUrl }));

                                                toast({
                                                    title: 'Image uploaded',
                                                    description: 'Thumbnail updated successfully.',
                                                });
                                            } catch (error: any) {
                                                console.error('Upload error:', error);
                                                toast({
                                                    title: 'Error uploading image',
                                                    description: error.message || 'Ensure "blog_images" bucket exists in Supabase Storage.',
                                                    variant: 'destructive',
                                                });
                                            } finally {
                                                setIsUploading(false);
                                                e.target.value = '';
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        disabled={isUploading}
                                        className="h-9 w-9 rounded-xl shrink-0 border-border/80"
                                        onClick={() => document.getElementById('image-upload')?.click()}
                                    >
                                        {isUploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>

                            {/* Image Preview Container */}
                            <div className="aspect-video w-full bg-muted/40 rounded-xl overflow-hidden border border-border/70 flex items-center justify-center relative group">
                                {formData.thumbnail_url ? (
                                    <>
                                        <img
                                            src={formData.thumbnail_url}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={(e) => (e.currentTarget.style.display = 'none')}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setFormData((prev) => ({ ...prev, thumbnail_url: '' }))}
                                            className="absolute top-2 right-2 bg-background/80 hover:bg-destructive hover:text-destructive-foreground p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                                            title="Remove image"
                                        >
                                            <X className="size-3.5" />
                                        </button>
                                    </>
                                ) : (
                                    <div
                                        onClick={() => document.getElementById('image-upload')?.click()}
                                        className="text-muted-foreground text-xs flex flex-col items-center gap-1.5 cursor-pointer p-4 text-center hover:text-foreground transition-colors"
                                    >
                                        <ImageIcon className="h-8 w-8 opacity-40" />
                                        <span>Click to upload 16:9 banner</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* 3. Search Engine Optimization (SEO) */}
                    <Card className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                                <Globe className="size-4 text-primary" />
                                <span>Search Engine Optimization</span>
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Fine-tune how this article appears on Google.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Google SERP Snippet Preview */}
                            <div className="border border-border/70 rounded-xl p-3 bg-muted/20 space-y-1">
                                <div className="text-[10px] text-muted-foreground truncate">
                                    https://merchantwealth.in › blog › {formData.slug || 'article-title'}
                                </div>
                                <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 line-clamp-1">
                                    {formData.meta_title || formData.title || 'Article Title - Merchant Wealth'}
                                </div>
                                <div className="text-[11px] text-muted-foreground line-clamp-2">
                                    {formData.meta_description || formData.short_description || 'Insights on wealth management, SIP compounding, and portfolio planning by Hasan Merchant.'}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">Meta Title</Label>
                                    <span className="text-[10px] text-muted-foreground">
                                        {(formData.meta_title || '').length} / 60
                                    </span>
                                </div>
                                <Input
                                    value={formData.meta_title}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, meta_title: e.target.value }))}
                                    placeholder={formData.title.slice(0, 55) || 'SEO headline...'}
                                    className="text-xs rounded-xl border-border/80 h-9"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">Meta Description</Label>
                                    <span className="text-[10px] text-muted-foreground">
                                        {(formData.meta_description || '').length} / 160
                                    </span>
                                </div>
                                <Textarea
                                    value={formData.meta_description}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, meta_description: e.target.value }))}
                                    placeholder="Search engine summary..."
                                    rows={3}
                                    className="text-xs rounded-xl border-border/80 resize-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs">Target Keywords</Label>
                                <Input
                                    value={formData.meta_keywords}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, meta_keywords: e.target.value }))}
                                    placeholder="mutual funds, sip calculator, wealth management"
                                    className="text-xs rounded-xl border-border/80 h-9"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <AIBlogWriter
                isOpen={isAIWriterOpen}
                onClose={() => setIsAIWriterOpen(false)}
                onApply={handleAIApply}
            />
        </div>
    );
};

export default BlogEditor;
