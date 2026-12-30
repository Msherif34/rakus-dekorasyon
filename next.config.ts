import type { NextConfig } from "next";
import { ALT_YOL } from "./src/lib/yol";

if (ALT_YOL && !/^(\/[\w.-]+)+$/.test(ALT_YOL)) throw new Error(`NEXT_PUBLIC_BASE_PATH "/klasor" biçiminde olmalı, gelen: "${ALT_YOL}"`);

const nextConfig: NextConfig = {
  output: "export",
  // Alt klasörde yayın (ör. GitHub Pages) için; boşken site kökte çalışır.
  basePath: ALT_YOL,
  // /takip -> out/takip/index.html: her statik hostingde ek ayar gerektirmeden açılır.
  trailingSlash: true,
  images: {
    // Statik yayında sunucu yok; boyutlar derlemeden önce scripts/gorseller.mjs ile üretilir.
    loader: "custom",
    loaderFile: "./src/lib/gorsel-yukleyici.ts",
    deviceSizes: [640, 1000],
    imageSizes: [320, 480],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
