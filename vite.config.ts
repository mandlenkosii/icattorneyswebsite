import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SITEMAP_PATHS, SITE } from "./src/data/site";

/**
 * Writes robots.txt and sitemap.xml into the build, using SITE.url and the
 * page list in src/data/site.ts so they never drift from the site itself.
 */
function seoFiles(): Plugin {
  return {
    name: "seo-files",
    apply: "build",
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      const urls = SITEMAP_PATHS.map(
        (path) => `  <url>\n    <loc>${SITE.url}${path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`,
      ).join("\n");

      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoFiles()],
});
