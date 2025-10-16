
export default {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  wsBaseUrl: import.meta.env.VITE_WS_BASE_URL,
  loginApi: "/api/user/login",
  conversationWs: "/conversation",
  meetingArrgWs: "/meetingArrg",
  sessionsApi: "/api/sessions",
  messagesApi: "/api/messages",
  meetingInquiryWs: "/meetingInquiry",
  getHcpByUserId: '/api/hcps/getHcpByUserId/user/{user_id}',
  getAllThemes: '/api/themes/getAllThemes',
  getTrainingAll: '/api/training/all',
  getScore: '/api/training/score',
  sttWs:'/stt/',
  ttsWs:'/tts/',
};