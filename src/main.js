<<<<<<< HEAD
import { createApp } from "vue";
import App from "./App.vue";
// 1. 引入路由实例
import router from "./router/index.js";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";

const app = createApp(App);

app.use(router);
app.use(ElementPlus);
app.mount("#app");
=======
<<<<<<< HEAD
// src/main.js
import { createApp } from "vue";
import App from "./App.vue";

// ================== 引入 Element Plus 组件库 ==================
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";

// ================== 引入 Element Plus 图标 ==================
import * as ElementPlusIconsVue from "@element-plus/icons-vue";

// ================== 引入 Vue Router ==================
import { createRouter, createWebHistory } from "vue-router";
import UnderDevelopment from "./components/UnderDevelopment.vue";
import LoginCard from "./components/LoginCard.vue";

// ================== 引入 Pinia 状态管理 ==================
import { createPinia } from "pinia";

// ================== 引入全局样式 ==================
import "./assets/global.css";

// ================== 定义路由 ==================
const routes = [
  {
    path: "/login",
    name: "Login",
    component: LoginCard,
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
  // 默认重定向到登录页
  {
    path: "/",
    redirect: "/login",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL), // 推荐使用 BASE_URL
  routes,
});

// ================== 创建应用实例 ==================
const app = createApp(App);

// ================== 使用插件 ==================
app.use(ElementPlus); // Element Plus 组件库
app.use(createPinia()); // Pinia 状态管理
app.use(router); // Vue Router 路由

// ================== 全局注册所有 Element Plus 图标 ==================
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// ================== 挂载应用 ==================
app.mount("#app");
=======
import { createApp } from 'vue';
import App from './App.vue';
// Element Plus 组件库及样式
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
// Element Plus 图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
// Pinia 状态管理
import { createPinia } from 'pinia';
 
// 创建 Vue 应用实例
const app = createApp(App);
 
// 注册 Element Plus 组件库
app.use(ElementPlus);
// 注册 Element Plus 所有图标，作为全局组件
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component);
}
 
// 注册 Pinia 状态管理
app.use(createPinia());
 

app.mount('#app');
>>>>>>> befcfdd1bca6b4739c73ae7665d908e3d67bca8d
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
