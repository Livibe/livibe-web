/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export, served by Cloudflare (see wrangler.jsonc)
  output: "export",
  images: { unoptimized: true },
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
