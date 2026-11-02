'use client';

import { useAuth } from "@/contexts/AuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, isAdmin, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/auth?redirect=/admin');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground font-medium">Verifying administrator credentials...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
                <div className="max-w-md w-full text-center space-y-4">
                    <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight">Redirecting to Sign In...</h2>
                    <p className="text-muted-foreground text-sm">
                        Please sign in with your administrator account to access the admin panel.
                    </p>
                    <Button onClick={() => router.push('/auth?redirect=/admin')} className="w-full">
                        Sign In
                    </Button>
                </div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
                <div className="max-w-md w-full text-center space-y-4">
                    <div className="h-16 w-16 mx-auto rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
                        <ShieldAlert className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight">Access Restricted</h2>
                    <p className="text-muted-foreground text-sm">
                        You are logged in as <span className="font-semibold text-foreground">{user.email}</span>, but your account does not have administrator privileges.
                    </p>
                    <div className="flex flex-col gap-2 pt-2">
                        <Button onClick={() => router.push('/auth?redirect=/admin')} className="w-full">
                            Sign In with Admin Account
                        </Button>
                        <Button variant="outline" onClick={() => router.push('/dashboard')} className="w-full">
                            Go to Client Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        );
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
