<!-- src/components/LoginCard.vue -->
<template>
    <div class="login-card">
<<<<<<< HEAD
        <!-- 功能选择标题 -->
        <div class="function-title">
            <h2>请选择您需要的功能8222</h2>
=======

        <!-- 功能选择标题 -->
        <div class="function-title">
            <h2>请选择您需要的功能</h2>
>>>>>>> 98f5afe53500f7cc3aa6a69ab6fa1627b0b20468
        </div>

        <!-- 功能模块 -->
        <div class="function-modules">
            <!-- AI销售助手模块 -->
            <div class="module-card" @click="navigateTo('ai-assistant')">
                <div class="module-icon">
                    <el-icon>
                        <MagicStick />
                    </el-icon>
                </div>
                <h3>AI销售助手</h3>
                <p class="module-desc">智能推荐药品，提供专业话术，提升销售转化率</p>
            </div>

            <!-- 工作待办模块 -->
            <div class="module-card" @click="navigateTo('todo')">
                <div class="module-icon">
                    <el-icon>
                        <Calendar />
                    </el-icon>
                </div>
                <h3>工作待办</h3>
                <p class="module-desc">管理日常任务，设置提醒，确保工作有条不紊</p>
            </div>

            <!-- 客户画像模块 -->
            <div class="module-card" @click="navigateTo('customer-profile')">
                <div class="module-icon">
                    <el-icon>
                        <User />
                    </el-icon>
                </div>
                <h3>客户画像</h3>
                <p class="module-desc">全面了解客户信息，制定个性化销售策略</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { MagicStick, Calendar, User } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 定义跳转逻辑
const navigateTo = (module) => {
    const routes = {
        'ai-assistant': '/ai-sales-assistant',
        todo: '/work-todo',
        'customer-profile': '/customer-profile'
    }

    const path = routes[module]
    if (path) {
        router.push(path)
    }
}
</script>

<style scoped>
.login-card {
    background: linear-gradient(135deg, #95a7f7 20%, #a274cf 80%);
    border-radius: 20px;
    color: white;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    max-width: 800px;
    padding: 20px;
    animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}


.subtitle {
    font-size: 1.1rem;
    opacity: 0.9;
    margin-bottom: 30px;
}

.function-title {
    text-align: center;
    margin-bottom: 30px;
}

.function-title h2 {
    font-size: 1.8rem;
    font-weight: 600;
    position: relative;
    display: inline-block;
}


.function-modules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 25px;
    margin-top: 10px;
}

.module-card {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(10px);
    border-radius: 15px;
    padding: 15px 30px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    border: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.module-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
    background: rgba(255, 255, 255, 0.25);
}

.module-icon {
    width: 60px;
    height: 60px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 15px;
    font-size: 24px;
    transition: all 0.3s ease;
}

.module-card:hover .module-icon {
    background: #ffd700;
    transform: scale(1.1);
}

.module-card h3 {
    font-size: 1.3rem;
    font-weight: 600;
    margin-bottom: 70%;
}

.module-desc {
    font-size: 0.95rem;
    opacity: 0.85;
    line-height: 1.5;
    margin: 0;
}

/* 响应式设计 */
@media (max-width: 480px) {
    .login-card {
        padding: 15px;
        border-radius: 10px;
    }


    .subtitle {
        font-size: 1rem;
        margin-bottom: 20px;
    }

    .function-title h2 {
        font-size: 1.4rem;
        margin-bottom: 20px;
    }

    .function-modules {
        grid-template-columns: 1fr;
        gap: 15px;
    }

    .module-card {
        padding: 15px;
        border-radius: 10px;
    }


    .module-icon {
        width: 45px;
        height: 45px;
        font-size: 18px;
        margin-bottom: 10px;
    }

    .module-card h3 {
        font-size: 1.1rem;
        margin-bottom: 10px;
    }

    .module-desc {
        font-size: 0.9rem;
    }
}
</style>