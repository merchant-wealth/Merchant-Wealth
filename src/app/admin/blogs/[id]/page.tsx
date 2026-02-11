'use client';

import { useEffect, useState } from 'react';
import BlogEditor from '@/components/admin/BlogEditor';
import { supabase } from '@/integrations/supabase/client';
import { useParams } from 'next/navigation';

export default function EditBlogPage() {
    const params = useParams();
    const [blog, setBlog] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlog = async () => {
            if (!params.id) return;

            const { data, error } = await supabase
                .from('blogs')
                .select('*')
                .eq('id', params.id)
                .single();

            if (error) {
                console.error('Error fetching blog:', error);
            } else {
                setBlog(data);
            }
            setLoading(false);
        };

        fetchBlog();
    }, [params.id]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>;
    }

    if (!blog) {
        return <div className="flex h-screen items-center justify-center">Blog post not found</div>;
    }

    return <BlogEditor initialData={blog} />;
}
