import request from "@/utils/request"; // 已用统一配置的 request
import config from "@/config"; // 引入统一配置

export function login(data) {
  return request({
    // 使用配置拼接完整地址
    url: `${config.apiBaseUrl}${config.loginApi}`,
    method: "POST",
    data,
  });
}
