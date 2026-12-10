// Static export for GitHub Pages. NEXT_PUBLIC_BASE_PATH is set by the deploy
// workflow when the repo is not <user>.github.io (e.g. "/my-repo").
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
