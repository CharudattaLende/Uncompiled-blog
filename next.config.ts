import type { NextConfig } from "next";
const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
const nextConfig: NextConfig = {
  images: {
    remotePatterns: base
      ? [new URL("/storage/v1/object/public/blog-media/**", base)]
      : [],
  },
};
export default nextConfig;
