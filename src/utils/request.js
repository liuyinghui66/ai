import axios from "axios";

const service = axios.create({
  baseURL: "http://10.52.129.151:8041/api",
  timeout: 5000,
  headers: {
    "Content-Type": "application/json;charset=UTF-8", // 请求头
  },
});
// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 接口文档里的请求头
    config.headers["accept"] = "application/json";
    config.headers["x-request-ID"] = "onlyOne";
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// 响应拦截器（统一处理响应）
service.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response.status === 403) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default service;
