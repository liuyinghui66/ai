import axios from "axios";

// 创建 axios 实例，配置基础地址、超时时间
const request = axios.create({
  baseURL: "/api",
  timeout: 5000,
  headers: {
    "Content-Type": "application/json;charset=UTF-8", // 设置请求头的编码格式
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 接口文档里的请求头，除了 content-Type（axios 会根据请求体自动设）
    config.headers["accept"] = "application/json"; // 示例
    config.headers["x-request-ID"] = "自定义唯一标识";
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器（统一处理响应）
request.interceptors.response.use(
  (response) => {
    // 直接返回响应体，简化后续使用
    return response.data;
  },
  (error) => {
    // 统一处理错误，比如弹提示
    console.error("请求出错：", error);
    return Promise.reject(error);
  }
);

export default request;
