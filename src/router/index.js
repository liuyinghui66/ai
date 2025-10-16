// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
import HomePage from "../views/HomePage.vue";
import Login from "../views/Login.vue";
import AiSales from "../views/AiSales.vue";
import Work from "../views/Work.vue";
import Management from "../views/Management.vue";
import Customer from "../views/Customer.vue";
import Error from "../views/Error.vue";
import UserInfo from "../views/UserInfo.vue";
import HistoryView from "../views/HistoryView.vue";
import Scene from "../views/Scene.vue";
import Doctor from "../views/Doctor.vue";
import MeetingDetailView from '../views/MeetingDetailView.vue';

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
    path: '/user-info',
    component: UserInfo,
    meta: { requiresAuth: true },
  },
  {
    path: '/history',
    component: HistoryView,
    meta: { requiresAuth: true },
  },
  {
    path: '/scene',
    component: Scene,
    meta: { requiresAuth: true },
  },
  {
    path: '/doctor',
    component: Doctor,
    meta: { requiresAuth: true },
  },
  {
    path: "/",
    redirect: "/login", // 统一写法，建议用完整路径
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes: routes,
});

// 全局变量：内存中缓存 token（避免 localStorage 写入延迟）
let inMemoryToken = null;

/**
 * 路由守卫：检查登录状态
 * 优先检查内存，再检查 localStorage
 */
router.beforeEach((to, from, next) => {
  let hasValidToken = false;
  // 1️⃣ 先检查内存中的 token
  if (inMemoryToken) {
    hasValidToken = true;
  } else {
    const tokenStr = localStorage.getItem("access_token");
    if (tokenStr) {
      try {
        const tokenInfo = JSON.parse(tokenStr);
        const currentTime = new Date().getTime();

        if (tokenInfo.expire && currentTime <= tokenInfo.expire) {
          hasValidToken = true;
          // 同步到内存，提升下次访问速度
          inMemoryToken = tokenInfo.value;
        } else {
          console.warn('❌ token 已过期，清除');
          localStorage.removeItem("access_token");
        }
      } catch (error) {
        console.error('❌ 解析 token 失败', error);
        localStorage.removeItem("access_token");
      }
    } else {
      console.log('🔍 未找到 token');
    }
  }

  if (to.meta.requiresAuth) {
    if (hasValidToken) {
      next(); // ✅ 放行
    } else {
      console.log('🚫 无有效 token，跳转到 /login');
      next("/login");
    }
  } else {
    next(); // 不需要认证的页面直接放行
  }
});

/**
 * 导出设置 token 的方法，供 login 时调用
 * @param {Object} tokenInfo - { value, expire }
 */
export const setAuthToken = (tokenInfo) => {
  if (tokenInfo && tokenInfo.value) {
    inMemoryToken = tokenInfo.value;
    localStorage.setItem("access_token", JSON.stringify(tokenInfo));
  }
};

/**
 * 导出清除 token 方法
 */
export const clearAuthToken = () => {
  inMemoryToken = null;
  localStorage.removeItem("access_token");
  console.log('🔓 Token 已清除');
};

export default router;





