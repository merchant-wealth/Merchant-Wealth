"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ViewTrackerProps {
    blogId: string;
}

const ViewTracker = ({ blogId }: ViewTrackerProps) => {
    const hasTracked = useRef(false);

    useEffect(() => {
        if (hasTracked.current) return;

        const trackView = async () => {
            hasTracked.current = true;
            try {
                // Use RPC if available for atomic increment
                // Otherwise update directly (less accurate due to race conditions but okay for MV)
                // Assuming increment_view_count RPC exists from our SQL setup
                const { error } = await supabase.rpc('increment_view_count', { blog_id: blogId });

                if (error) {
                    console.error("Failed to track view:", error);
                }
            } catch (err) {
                console.error("View tracking error:", err);
            }
        };

        // Small delay to ensure it's a real view
        const timer = setTimeout(trackView, 2000);
        return () => clearTimeout(timer);
    }, [blogId]);

    return null; // Invisible component
};

export default ViewTracker;
