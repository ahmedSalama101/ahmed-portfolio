const apiUrl = process.env.API_URL ?? "http://localhost:8080";
// Static mode is used for GitHub Pages: the page is rendered once at build time.
const isStatic = process.env.STATIC_EXPORT === "true";

/** @type {import('next').NextConfig} */
const nextConfig = isStatic
  ? {
      output: "export",
      basePath: process.env.BASE_PATH ?? "",
      trailingSlash: true,
      poweredByHeader: false,
    }
  : {
      output: "standalone",
      poweredByHeader: false,
      // The browser talks to this app only. Next proxies /api/* to the Rust service.
      async rewrites() {
        return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
      },
    };

export default nextConfig;
