'use client';

import { AdminAuthProvider, useAdminAuth } from "@/contexts/AdminAuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLogin from "@/components/admin/AdminLogin";
import { Loader2 } from "lucide-react";

function AdminShell({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, loading } = useAdminAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground font-medium">Verifying admin session...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <AdminLogin />;
    }

    return (
        <div className="flex min-h-screen w-full bg-background">
            <AdminSidebar />
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminAuthProvider>
            <SidebarProvider>
                <AdminShell>{children}</AdminShell>
            </SidebarProvider>
        </AdminAuthProvider>
    );
}
