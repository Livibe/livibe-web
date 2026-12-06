/** @type {import('next').NextConfig} */
const nextConfig = {
  cleanDistDir: true,
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
