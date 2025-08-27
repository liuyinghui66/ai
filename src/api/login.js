import request from "@/utils/request";

// 登录请求函数，参数 data 是 { account, password }
export function login(data) {
  return request({
    url: "/user/login", // 接口路径
    method: "POST",
    data, // 请求体， JSON 格式
  });
}
