<!-- src/components/BottomTab.vue -->
<template>
    <div class="bottom-tab">
        <div v-for="tab in tabs" :key="tab.name" :class="['tab-item', { active: activeTab === tab.name }]"
            @click="handleTabClick(tab.name)">
            <div class="tab-icon">
                <el-icon>
                    <component :is="tab.icon" />
                </el-icon>
            </div>
            <span class="tab-text">{{ tab.text }}</span>
        </div>
    </div>
</template>

<script setup>
<<<<<<< HEAD
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MagicStick, Calendar, User, HomeFilled } from '@element-plus/icons-vue'

// 路由映射
const TAB_ROUTES = {
    home: '/home',
    'ai-assistant': '/ai-sales-assistant',
    todo: '/work-todo',
    'customer-profile': '/customer-profile'
}

const route = useRoute()
const router = useRouter()

// 当前激活的 tab
const activeTab = ref('home')

// 标签数据
=======
import { MagicStick, Calendar, User, HomeFilled } from '@element-plus/icons-vue'
import { ref, watch } from 'vue'

const emit = defineEmits(['tab-change'])
const props = defineProps({
    active: {
        type: String,
        default: 'home'
    }
})

const activeTab = ref(props.active)

>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
const tabs = [
    { name: 'home', text: '首页', icon: HomeFilled },
    { name: 'ai-assistant', text: 'AI助手', icon: MagicStick },
    { name: 'todo', text: '待办', icon: Calendar },
    { name: 'customer-profile', text: '客户', icon: User }
]

<<<<<<< HEAD
// 点击标签：跳转路由
const handleTabClick = (tabName) => {
    const targetPath = TAB_ROUTES[tabName]
    if (targetPath && route.path !== targetPath) {
        router.push(targetPath)
    }
}

// 监听路由变化，自动更新 activeTab
watch(
    () => route.path,
    (path) => {
        const entry = Object.entries(TAB_ROUTES).find(([, routePath]) => routePath === path)
        activeTab.value = entry ? entry[0] : 'home'
    },
    { immediate: true }
)
=======
const handleTabClick = (tabName) => {
    activeTab.value = tabName
    emit('tab-change', tabName)
}

// 监听父组件传入的 active 值变化
watch(() => props.active, (newVal) => {
    activeTab.value = newVal
})
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
</script>

<style scoped>
.bottom-tab {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    background: #ffffff;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
    height: 70px;
    max-width: 800px;
    z-index: 1000;
    backdrop-filter: blur(10px);
    border-top: 1px solid #eaeaea;
}

.tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 10px 0;
    color: #666;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
}

.tab-item.active {
    color: #667eea;
}

.tab-item.active::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 40px;
    height: 3px;
    background: #667eea;
    border-radius: 2px;
}

.tab-icon {
    font-size: 24px;
    margin-bottom: 5px;
    transition: all 0.3s ease;
}

.tab-item:hover .tab-icon {
    transform: scale(1.1);
}

.tab-text {
    font-size: 12px;
    font-weight: 500;
}

<<<<<<< HEAD
=======
/* 动画效果 */
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
.tab-item {
    opacity: 0.8;
    transform: translateY(5px);
    animation: fadeInUpTab 0.5s ease-out forwards;
}

@keyframes fadeInUpTab {
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

<<<<<<< HEAD
=======
/* 响应式设计 */
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
@media (max-width: 480px) {
    .bottom-tab {
        height: 60px;
    }

    .tab-icon {
        font-size: 20px;
    }

    .tab-text {
        font-size: 11px;
    }
}
</style>