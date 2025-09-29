import axios from "axios";
import config from "@/config"; // 引入统一配置
 
const service = axios.create({
  // 使用配置中的 API 基础地址 + /api （若后端接口统一带 /api 前缀）
  baseURL: `${config.apiBaseUrl}/api`,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json;charset=UTF-8",
  },
});
// 请求拦截器（原有逻辑 + 新增过期校验）
service.interceptors.request.use(
  (config) => {
    // 原有逻辑：请求头处理
    // config.headers["accept"] = "application/json";
    config.headers["x-request-ID"] = "onlyOne";
    const tokenStr = localStorage.getItem("access_token");

    // 新增：处理token的过期逻辑
    if (tokenStr) {
      try {
        const tokenInfo = JSON.parse(tokenStr);
        // 判断是否是带过期时间的对象
        if (tokenInfo.expire) {
          if (new Date().getTime() > tokenInfo.expire) {
            // 过期则清除
            localStorage.removeItem("access_token");
            localStorage.removeItem("roles");
            localStorage.removeItem("username");
            window.location.href = "/login"; // 跳转登录页
          } else {
            // 未过期则携带 token
            config.headers["Authorization"] = `Bearer ${tokenInfo.value}`;
          }
        } else {
          // 兼容原有普通 token 存储
          config.headers["Authorization"] = `Bearer ${tokenStr}`;
        }
      } catch (error) {
        // 解析失败（非 JSON 格式），清除异常 token
        localStorage.removeItem("access_token");
        window.location.href = "/login";
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器（统一处理响应，原有逻辑保持不变）
service.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response.status === 403) {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default service;
