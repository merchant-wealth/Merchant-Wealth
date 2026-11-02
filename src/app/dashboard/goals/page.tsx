'use client';

import FinancialGoalsPage from "@/views/FinancialGoalsPage";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function Page() {
    return (
        <ProtectedRoute>
            <FinancialGoalsPage />
        </ProtectedRoute>
    );
}

