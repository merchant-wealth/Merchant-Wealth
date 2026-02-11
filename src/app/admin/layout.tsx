'use client';

import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminAuthProvider>
            <SidebarProvider>
                <div className="flex min-h-screen w-full bg-background">
                    <AdminSidebar />
                    <main className="flex-1 overflow-auto">
                        {children}
                    </main>
                </div>
            </SidebarProvider>
        </AdminAuthProvider>
    );
}
