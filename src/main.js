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