import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/images/profile.webp", search: "?v=2" },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/CV_Fahreza_Adam_Nuardiansyah.pdf",
        headers: [
          {
            key: "Content-Disposition",
            value: 'attachment; filename="CV_Fahreza_Adam_Nuardiansyah.pdf"',
          },
          { key: "Cache-Control", value: "public, max-age=86400" },
        ],
      },
    ];
  },
};

export default nextConfig;
