import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removed 'output: standalone' for Vercel compatibility
  serverExternalPackages: ['@supabase/supabase-js'],
  images: {
    domains: ['localhost', 'vercel.app', '*.vercel.app'],
  },
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

export default nextConfig;
