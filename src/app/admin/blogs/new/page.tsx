import { Suspense } from 'react';
import BlogEditor from '@/components/admin/BlogEditor';

export const dynamic = "force-dynamic";

export default function NewBlogPage() {
    return (
        <Suspense fallback={<div>Loading editor...</div>}>
            <BlogEditor />
        </Suspense>
    );
}
