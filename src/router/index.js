// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import HomePage from "../views/HomePage.vue";
import Login from "../views/Login.vue";
import AiSales from "../views/AiSales.vue";
import Work from "../views/Work.vue";
import Customer from "../views/Customer.vue";
import Visit from "../views/Visit.vue"; // 新增导入

const routes = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { requiresAuth: false },
  },
  // 登录界面路由
  {
    path: "/home",
    name: "HomePage",
    component: HomePage,
    meta: { requiresAuth: true },
  },
  {
    path: "/ai-sales-assistant",
    name: "AI销售助手",
    component: AiSales,
    meta: { requiresAuth: true },
  },
  {
    path: "/work-todo",
    name: "工作待办",
    component: Work,
    meta: { requiresAuth: true },
  },
  {
    path: "/customer-profile",
    name: "客户画像",
    component: Customer,
    meta: { requiresAuth: true },
  },
  {
    path: "/visit-arrangement",
    name: "拜访安排",
    component: Visit,
    meta: { requiresAuth: true },
  },
  {
    path: "/",
    redirect: "login",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes: routes,
});

// 全局前置守卫
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem("token");
    if (token) {
      next(); // 有 token
    } else {
      next("/login"); // 没 token，跳登录页
    }
  } else {
    next(); // 不需要登录的页面，直接放行
  }
});

export default router;
