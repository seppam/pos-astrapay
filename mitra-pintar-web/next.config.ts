import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Generate a clean build output
  cleanDistDir: true,

  // Set base path for GitHub Pages deployment (e.g. /pos-astrapay)
  // Uncomment and set only when deploying to GitHub Pages subfolder:
  // basePath: "/mitra-pintar-web",

  // Asset prefix for CDN / absolute asset URLs (optional)
  // assetPrefix: "",

  // Enable strict mode for better React practices
  reactStrictMode: true,

  // Export as static site (SSG) — no server-side features needed.
  // This enables `next build` to produce a static `out/` directory
  // deployable to GitHub Pages, Netlify, or any static host.
  // If you later add API routes, remove this line and deploy to Vercel.
  output: "export",

  // Static image optimization
  images: {
    unoptimized: true, // Required for `output: 'export'`
  },
};

export default nextConfig;
