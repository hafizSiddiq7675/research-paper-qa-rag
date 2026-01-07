/** @type {import('next').NextConfig} */
const nextConfig = {
  // Moved from experimental.serverComponentsExternalPackages (Next.js 16+)
  serverExternalPackages: ['pdf-parse', 'mammoth', '@xenova/transformers'],
};

module.exports = nextConfig;
