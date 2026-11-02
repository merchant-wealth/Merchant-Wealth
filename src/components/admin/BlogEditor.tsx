'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { RefreshCw, Image as ImageIcon, ArrowLeft, Save, Sparkles, Upload } from 'lucide-react';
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
        meta_keywords: initialData?.meta_keywords || ''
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
        setFormData(prev => ({
            ...prev,
            title,
            slug: !initialData ? generateSlug(title) : prev.slug
        }));
    };

    const handleAIApply = (data: any) => {
        setFormData(prev => ({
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
            title: 'Applied',
            description: 'AI content applied to form. Please review before publishing.',
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (!user) {
                console.error('No user found in context');
                console.warn("User from context is missing, might fail RLS");
            } else {
                console.log('Current user:', user);
            }

            const blogData = {
                title: formData.title,
                slug: formData.slug || generateSlug(formData.title),
                short_description: formData.short_description,
                content: formData.content,
                thumbnail_url: formData.thumbnail_url,
                is_published: formData.is_published,
                meta_title: formData.meta_title,
                meta_description: formData.meta_description,
                meta_keywords: formData.meta_keywords,
                author_username: profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Admin',
                published_at: formData.is_published ? new Date().toISOString() : null,
                updated_at: new Date().toISOString()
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
                description: `Blog post ${initialData ? 'updated' : 'created'} successfully`
            });

            router.push('/admin?tab=blogs');
        } catch (error: any) {
            console.error('Detailed Error saving blog:', error);

            toast({
                title: 'Error',
                description: error?.message || 'Failed to save blog post. Check console.',
                variant: 'destructive'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 p-6 max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {initialData ? 'Edit Blog Post' : 'Create New Blog Post'}
                    </h1>
                    <Button
                        variant="secondary"
                        size="sm"
                        className="hidden md:flex gap-2 text-purple-700 bg-purple-100 hover:bg-purple-200 border border-purple-200"
                        onClick={() => setIsAIWriterOpen(true)}
                    >
                        <Sparkles className="h-4 w-4" />
                        Write with AI
                    </Button>
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="md:hidden text-purple-700 bg-purple-100"
                        onClick={() => setIsAIWriterOpen(true)}
                    >
                        <Sparkles className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isLoading} className="min-w-[120px]">
                        {isLoading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        {initialData ? 'Update' : 'Publish'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Info */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Post Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title" className="text-base font-semibold">Title</Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={handleTitleChange}
                                    placeholder="Enter a captivating title..."
                                    className="text-lg"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slug">Slug</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                        className="font-mono text-sm bg-muted/50"
                                    />
                                    <Button type="button" variant="ghost" size="icon" onClick={() => setFormData(prev => ({ ...prev, slug: generateSlug(prev.title) }))}>
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-base font-semibold">Content</Label>
                                <RichTextEditor
                                    value={formData.content}
                                    onChange={(value) => setFormData(prev => ({ ...prev, content: value }))}
                                    className="min-h-[500px]"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Short Description</Label>
                                <Textarea
                                    value={formData.short_description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, short_description: e.target.value }))}
                                    placeholder="A brief summary for preview cards..."
                                    rows={3}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Settings */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Publishing</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between border p-3 rounded-lg bg-muted/20">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Visibility</Label>
                                    <p className="text-xs text-muted-foreground">{formData.is_published ? 'Public' : 'Hidden (Draft)'}</p>
                                </div>
                                <Switch
                                    checked={formData.is_published}
                                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_published: checked }))}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Featured Image</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex gap-2">
                                <Input
                                    placeholder="Image URL..."
                                    value={formData.thumbnail_url}
                                    onChange={(e) => setFormData(prev => ({ ...prev, thumbnail_url: e.target.value }))}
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
                                                const fileName = `${Math.random()}.${fileExt}`;
                                                const filePath = `${fileName}`;

                                                const { error: uploadError } = await supabase.storage
                                                    .from('blog_images')
                                                    .upload(filePath, file);

                                                if (uploadError) throw uploadError;

                                                const { data: { publicUrl } } = supabase.storage
                                                    .from('blog_images')
                                                    .getPublicUrl(filePath);

                                                setFormData(prev => ({ ...prev, thumbnail_url: publicUrl }));

                                                toast({
                                                    title: 'Image uploaded successfully',
                                                    description: 'The image has been set as the blog thumbnail.',
                                                });
                                            } catch (error: any) {
                                                console.error('Upload error:', error);
                                                toast({
                                                    title: 'Error uploading image',
                                                    description: error.message || 'Failed to upload image. Ensure "blog_images" bucket exists.',
                                                    variant: 'destructive',
                                                });
                                            } finally {
                                                setIsUploading(false);
                                                // Reset input
                                                e.target.value = '';
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        disabled={isUploading}
                                        onClick={() => document.getElementById('image-upload')?.click()}
                                    >
                                        {isUploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>

                            <div className="aspect-video w-full bg-muted rounded-md overflow-hidden border flex items-center justify-center relative">
                                {formData.thumbnail_url ? (
                                    <img src={formData.thumbnail_url} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                ) : (
                                    <div className="text-muted-foreground text-xs flex flex-col items-center">
                                        <ImageIcon className="h-8 w-8 mb-1 opacity-50" />
                                        No Image
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">SEO</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-xs">Meta Title</Label>
                                <Input value={formData.meta_title} onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs">Keywords</Label>
                                <Input value={formData.meta_keywords} onChange={(e) => setFormData(prev => ({ ...prev, meta_keywords: e.target.value }))} placeholder="Comma separated..." />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs">Meta Description</Label>
                                <Textarea
                                    value={formData.meta_description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                                    rows={4}
                                    className="text-xs"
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
