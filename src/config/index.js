// export default {
//   // API 基础地址
//   apiBaseUrl: "http://192.168.113.54:8041",
//   // WebSocket 连接地址
//   wsBaseUrl: "ws://192.168.113.54:8041/ws",
//   loginApi: "/api/user/login",
//   conversationWs: "/conversation",
//   meetingArrgWs: "/meetingArrg",
//   sessionsApi:"/api/sessions",
//   messagesApi:"/api/messages",
//   meetingInquiryWs:"/meetingInquiry",
//   getHcpByUserId:'/hcps/getHcpByUserId/user/{user_id}',  
//   getAllThemes:'/themes/getAllThemes',  

// };
//jjh； 172.20.10.2
//djt:  10.52.129.148
//服务：52.80.99.27
//gy:10.52.129.134
//qyr:10.52.129.211


export default {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  wsBaseUrl: import.meta.env.VITE_WS_BASE_URL,
  loginApi: "/api/user/login",
  conversationWs: "/conversation",
  meetingArrgWs: "/meetingArrg",
  sessionsApi: "/api/sessions",
  messagesApi: "/api/messages",
  meetingInquiryWs: "/meetingInquiry",
  getHcpByUserId: '/hcps/getHcpByUserId/user/{user_id}',
  getAllThemes: '/themes/getAllThemes',
};