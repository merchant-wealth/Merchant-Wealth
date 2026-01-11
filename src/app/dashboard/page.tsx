'use client';

import ClientDashboard from "@/views/ClientDashboard";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function Page() {
    return (
        <ProtectedRoute>
            <ClientDashboard />
        </ProtectedRoute>
    );
}
