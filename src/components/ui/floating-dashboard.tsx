"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const FloatingDashboard = () => {
    return (
        <div className="relative w-full h-[300px] md:h-[400px] perspective-1000">
            <motion.div
                initial={{ rotateX: 20, rotateY: -20, opacity: 0, y: 50 }}
                animate={{ rotateX: 10, rotateY: -10, opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="absolute inset-0 w-full h-full transform-style-3d shadow-2xl rounded-xl border border-white/20 bg-black/40 backdrop-blur-md overflow-hidden"
            >
                {/* Dashboard Header */}
                <div className="h-12 border-b border-white/10 flex items-center px-4 gap-2">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-500/80" />
                        <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                        <div className="w-3 h-3 rounded-full bg-green-500/80" />
                    </div>
                    <div className="ml-4 w-32 h-2 rounded-full bg-white/10" />
                </div>

                {/* Dashboard Content Grid */}
                <div className="p-4 grid grid-cols-3 gap-4 h-[calc(100%-3rem)]">
                    {/* Sidebar Mock */}
                    <div className="hidden md:block col-span-1 bg-white/5 rounded-lg h-full p-3 space-y-3">
                        <div className="w-full h-8 rounded bg-white/10" />
                        <div className="w-3/4 h-4 rounded bg-white/5" />
                        <div className="w-3/4 h-4 rounded bg-white/5" />
                        <div className="w-3/4 h-4 rounded bg-white/5" />
                    </div>

                    {/* Main Content Mock */}
                    <div className="col-span-3 md:col-span-2 space-y-4">
                        {/* Chart Area */}
                        <div className="h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-lg border border-white/5 relative overflow-hidden">
                            <div className="absolute inset-0 flex items-end justify-around px-2 pb-2">
                                {[40, 60, 45, 70, 50, 80, 65].map((h, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ height: 0 }}
                                        animate={{ height: `${h}%` }}
                                        transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }}
                                        className="w-4 bg-primary/40 rounded-t"
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Stats Row */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="h-20 bg-white/5 rounded-lg p-3">
                                <div className="w-8 h-8 rounded-full bg-green-500/20 mb-2" />
                                <div className="w-16 h-3 rounded bg-white/10" />
                            </div>
                            <div className="h-20 bg-white/5 rounded-lg p-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500/20 mb-2" />
                                <div className="w-16 h-3 rounded bg-white/10" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Glossy Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20 pointer-events-none" />
            </motion.div>
        </div>
    );
};
