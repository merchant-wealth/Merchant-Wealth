

import { Suspense } from 'react';
import AdminPanel from '@/views/AdminPanel';

export const dynamic = "force-dynamic";

export default function AdminPage() {
    return (
        <Suspense fallback={<div>Loading admin panel...</div>}>
            <AdminPanel />
        </Suspense>
    );
}
