
"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function TopLoader() {
    const [progress, setProgress] = useState(0);
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        // Start progress
        setProgress(30);

        // Simulate loading steps
        const timer1 = setTimeout(() => setProgress(60), 200);
        const timer2 = setTimeout(() => setProgress(80), 400);
        const timer3 = setTimeout(() => setProgress(100), 600);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
            clearTimeout(timer3);
        };
    }, [pathname, searchParams]);

    useEffect(() => {
        if (progress === 100) {
            const timer = setTimeout(() => setProgress(0), 500); // Hide after completion
            return () => clearTimeout(timer);
        }
    }, [progress]);

    if (progress === 0) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent">
            <div
                className="h-full bg-primary shadow-[0_0_10px_var(--primary)] transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}
