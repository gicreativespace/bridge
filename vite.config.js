import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import schoolConfig from "./src/school.config.js";

function schoolManifest() {
  return {
    name: schoolConfig.appName,
    short_name: schoolConfig.schoolName,
    description: `${schoolConfig.schoolName} — School community app.`,
    id: "./",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#f3f8fb",
    theme_color: "#eaf5fa",
    icons: [
      {
        src: schoolConfig.schoolLogo,
        sizes: "180x180",
        type: "image/webp",
        purpose: "any"
      }
    ]
  };
}

function schoolManifestPlugin() {
  return {
    name: "school-config-manifest",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "manifest.webmanifest",
        source: JSON.stringify(schoolManifest(), null, 2)
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), schoolManifestPlugin()],
  base: "./"
});
