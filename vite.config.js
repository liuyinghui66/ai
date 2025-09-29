import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import config from "./src/config"; // 引入统一配置

export default defineConfig({
  server: {
    port: 8000,
    proxy: {
      "/api": {
        target: config.apiBaseUrl, // 使用配置的 API 基础地址
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  plugins: [vue()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
