// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import HomePage from "../views/HomePage.vue";
import Login from "../views/Login.vue";
import AiSales from "../views/AiSales.vue";
import Work from "../views/Work.vue";
import Management from "../views/Management.vue";
import Customer from "../views/Customer.vue";
import Error from "../views/Error.vue";
import MeetingDetailView from '../views/MeetingDetailView.vue'


const routes = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { requiresAuth: false },
  },
  {
    path: "/error",
    name: "error",
    component: Error,
    meta: { requiresAuth: true },
  },

  {
    path: "/home",
    component: HomePage,
    meta: { requiresAuth: true },
  },
  {
    path: "/ai-sales-assistant",
    component: AiSales,
    meta: { requiresAuth: true },
  },
  {
    path: "/work-todo",
    component: Work,
    meta: { requiresAuth: true },
  },
  {
    path: "/management",
    component: Management,
    meta: { requiresAuth: true },
  },
  {
    path: "/customer-profile",
    component: Customer,
    meta: { requiresAuth: true },
  },
  {
    path: '/meeting-detail',
    component: MeetingDetailView,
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

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const tokenStr = localStorage.getItem("access_token");
    if (tokenStr) {
      try {
        const tokenInfo = JSON.parse(tokenStr);
        if (tokenInfo.expire && new Date().getTime() <= tokenInfo.expire) {
          next(); // 有有效 token
        } else {
          next("/login"); // token 无效，跳登录页
        }
      } catch (error) {
        localStorage.removeItem("access_token");
        next("/login");
      }
    } else {
      next("/login"); // 没 token，跳登录页
    }
  } else {
    next(); // 不需要登录的页面，直接放行
  }
});

export default router;






