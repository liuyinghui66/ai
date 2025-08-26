// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import UnderDevelopment from "./components/UnderDevelopment.vue";
import Login from "./components/LoginCard.vue";

const routes = [
  // 登录界面路由
  {
    path: "/login",
    name: "Login",
    component: Login,
  },
  {
    path: "/ai-sales-assistant",
    name: "AI销售助手",
    component: UnderDevelopment,
  },
  {
    path: "/work-todo",
    name: "工作待办",
    component: UnderDevelopment,
  },
  {
    path: "/customer-profile",
    name: "客户画像",
    component: UnderDevelopment,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
