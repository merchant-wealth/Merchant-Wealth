import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    trailingSlash: true,
    reactStrictMode: true,
    compiler: {
        removeConsole: process.env.NODE_ENV === "production",
    },
    typescript: {
        ignoreBuildErrors: true,
    },
};

export default nextConfig;
