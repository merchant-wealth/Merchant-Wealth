'use client';

import YearlyReviewsPage from "@/views/YearlyReviewsPage";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function Page() {
    return (
        <ProtectedRoute>
            <YearlyReviewsPage />
        </ProtectedRoute>
    );
}

