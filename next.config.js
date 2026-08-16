/** @type {import('next').NextConfig} */

// basePath must match the GitHub Pages repository name so asset URLs resolve
// under https://<user>.github.io/<repo>/. Override via REPO_NAME in CI.
const repoName = process.env.REPO_NAME || 'indonesian-throughflow';
const basePath = process.env.NODE_ENV === 'production' ? `/${repoName}` : '';

const nextConfig = {
  output: 'export',
  basePath,
  env: {
    // Lets client components build correct asset URLs for data/ under
    // the production basePath — see components/field/loadAssets.ts.
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: { unoptimized: true },
  reactStrictMode: true,
};

module.exports = nextConfig;
