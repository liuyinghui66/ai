// import { defineConfig } from "vite";
// import vue from "@vitejs/plugin-vue";
// import config from "./src/config"; // 引入统一配置

// export default defineConfig({
//   server: {
//     port: 8000,
//     proxy: {
//       "/api": {
//         target: config.apiBaseUrl, // 使用配置的 API 基础地址
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/api/, ""),
//       },
//     },
//   },
//   plugins: [vue()],
//   resolve: {
//     alias: {
//       "@": "/src",
//     },
//   },
// });


import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig(({ mode }) => {
  // 可以根据 mode 做不同逻辑（目前我们直接用环境变量）
  const apiBaseUrl = process.env.VITE_API_BASE_URL;
  const wsBaseUrl = process.env.VITE_WS_BASE_URL;

  return {
    server: {
      port: 8000,
      proxy: {
        // 👇 代理 HTTP 请求：/api → 后端 API
        "/api": {
          target: apiBaseUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },

        "/ws": {
          target: wsBaseUrl, 
          changeOrigin: true,
          ws: true, 
          rewrite: (path) => path,
        },
      },
    },
    plugins: [vue()],
    resolve: {
      alias: {
        "@": "/src",
      },
    },
  };
});