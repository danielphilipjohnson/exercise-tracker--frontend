import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://danielphilipjohnson.github.io/",
  base:"exercise-tracker--frontend",
  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [react()],
});
