'use client';

import { AdminAuthProvider, useAdminAuth } from "@/contexts/AdminAuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/admin/AdminSidebar";

function AdminShell({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, loading } = useAdminAuth();

    // Before authentication (login screen) or while the session is being
    // verified, render the content full-width without the admin sidebar.
    if (loading || !isAuthenticated) {
        return <div className="min-h-screen w-full bg-background">{children}</div>;
    }

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full bg-background">
                <AdminSidebar />
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </SidebarProvider>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminAuthProvider>
            <AdminShell>{children}</AdminShell>
        </AdminAuthProvider>
    );
}
