import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://sd2.marcebollin.com",
  output: "static",
  vite: {
    // Small client scripts must stay external under the deployed CSP.
    build: { assetsInlineLimit: 0 },
    server: {
      allowedHosts: [".trycloudflare.com"]
    }
  },
  build: {
    format: "directory",
    inlineStylesheets: "never"
  }
});
