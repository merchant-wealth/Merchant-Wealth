'use client';

import { Suspense } from 'react';
import AuthPage from "@/views/AuthPage";
import { Loader2 } from 'lucide-react';

export default function Page() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <AuthPage />
        </Suspense>
    );
}
