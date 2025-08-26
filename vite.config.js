import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  server: {
<<<<<<< HEAD
    port: 8000,
=======
    port: 8080,
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
    proxy: {
      "/api": {
        target: "http://your-backend-url.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  plugins: [vue()],
<<<<<<< HEAD
  resolve: {
    alias: {
      "@": "/src",
    },
  },
=======
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
});
