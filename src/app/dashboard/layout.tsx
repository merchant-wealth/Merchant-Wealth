"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import EmailVerificationModal from "@/components/auth/EmailVerificationModal";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    {children}
                </SidebarInset>
            </SidebarProvider>
            <EmailVerificationModal />
        </NextThemesProvider>
    );
}
