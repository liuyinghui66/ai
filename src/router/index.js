// src/router/index.js
import { createRouter, createWebHistory } from "vue-router";
<<<<<<< HEAD
import HomePage from "../views/HomePage.vue";
import Login from "../views/Login.vue";
import AiSales from "../views/AiSales.vue";
import Work from "../views/Work.vue";
import Customer from "../views/Customer.vue";

const routes = [
=======
import UnderDevelopment from "./components/UnderDevelopment.vue";
import Login from "./components/LoginCard.vue";

const routes = [
  // 登录界面路由
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
  {
    path: "/login",
    name: "Login",
    component: Login,
  },
<<<<<<< HEAD
  // 登录界面路由
  {
    path: "/home",
    name: "HomePage",
    component: HomePage,
  },
  {
    path: "/ai-sales-assistant",
    name: "AI销售助手",
    component: AiSales,
=======
  {
    path: "/ai-sales-assistant",
    name: "AI销售助手",
    component: UnderDevelopment,
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
  },
  {
    path: "/work-todo",
    name: "工作待办",
<<<<<<< HEAD
    component: Work,
=======
    component: UnderDevelopment,
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
  },
  {
    path: "/customer-profile",
    name: "客户画像",
<<<<<<< HEAD
    component: Customer,
  },
  {
    path: "/",
    redirect: "login",
=======
    component: UnderDevelopment,
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
