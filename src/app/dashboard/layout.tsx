"use client";

import { AppLayout } from "@/components/app-layout";
import EmailVerificationModal from "@/components/auth/EmailVerificationModal";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AppLayout>
            {children}
            <EmailVerificationModal />
        </AppLayout>
    );
}
