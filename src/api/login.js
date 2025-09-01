import request from "@/utils/request";

export function login(data) {
  return request({
    url: "http://10.52.129.151:8041/api/user/login", // 接口路径
    method: "POST",
    data, // 请求体， JSON 格式
  });
}
