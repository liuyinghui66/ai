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
    },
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
    },
    {
        path: "/work-todo",
        name: "工作待办",
        component: Work,
    },
    {
        path: "/customer-profile",
        name: "客户画像",
        component: Customer,
    },
    {
        path: "/visit-arrangement", // 新增拜访安排路由
        name: "拜访安排",
        component: Visit,
    },
    {
        path: "/",
        redirect: "login",
    },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
});

export default router;
