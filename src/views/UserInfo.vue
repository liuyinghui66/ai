<template>
    <header class="sales-header">
        <div class="header-title">用户信息</div>
    </header>
    <div class="user-info-container">
        <!-- 返回按钮 -->
        <div class="back-button">
            <el-button icon="Back" circle @click="goBack" />
        </div>


        <!-- 用户卡片 -->
        <el-card class="user-card" shadow="hover">
            <!-- 头像 + 名称 -->
            <div class="user-avatar-wrapper">
                <el-avatar :size="80" :src="avatar" />
                <span class="user-name">{{ userInfo.name || '未知用户' }}</span>
            </div>

            <!-- 用户信息列表 -->
            <el-descriptions :column="1" border class="user-info-list">
                <el-descriptions-item label="用户ID">
                    <el-tag size="small">{{ userInfo.userId || '未获取' }}</el-tag>
                </el-descriptions-item>

                <el-descriptions-item label="用户名">
                    {{ userInfo.name || '未设置' }}
                </el-descriptions-item>

                <el-descriptions-item label="角色">
                    <el-tag v-for="role in userInfo.roles" :key="role" size="small" type="success"
                        style="margin-right: 5px;">
                        {{ role }}
                    </el-tag>
                </el-descriptions-item>

                <el-descriptions-item label="登录状态">
                    <el-tag type="success" size="small">已登录</el-tag>
                </el-descriptions-item>
            </el-descriptions>

            <!-- 退出登录按钮 -->
            <div class="action-buttons">
                <el-button type="danger" @click="logout">退出登录</el-button>
            </div>
        </el-card>
    </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 用户头像（默认）
const avatar = 'src/assets/image.png'

// 用户信息（从 localStorage 读取）
const userInfo = reactive({
    userId: localStorage.getItem('userId') || '',
    name: localStorage.getItem('username') || '',
    roles: JSON.parse(localStorage.getItem('roles') || '[]'),
})

// 返回上一页
const goBack = () => {
    router.go(-1) // 返回上一页
}

// 退出登录
const logout = () => {
    // 清除用户信息
    localStorage.removeItem('roles')
    localStorage.removeItem('username')
    localStorage.removeItem('userId')
    // 如果你有 setAuthToken / removeAuthToken，也可以在这里调用

    // 跳转到登录页
    router.push('/login')
}
</script>

<style scoped>
.sales-header {
    background: #4d5d8e;
    color: #fff;
    padding: 25px;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    width: 100%;
    box-sizing: border-box;
}

.header-title {
    font-size: 16px;
    flex: 1;
    text-align: center;
    /* 文字居中 */
}


.user-info-container {
    width: 90%;
    margin: 40px auto;
    padding: 60px 20px;
    position: relative;
    background-color: rgba(245, 245, 245, 0.3);
}

/* 返回按钮 */
.back-button {
    position: absolute;
    top: 40px;
    left: 20px;
}

.user-card {
    border-radius: 12px;
    margin-top: 20px;
}

.user-avatar-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    gap: 12px;
}

.user-name {
    font-size: 18px;
    font-weight: 600;
    color: #333;
}

.user-info-list {
    margin-bottom: 20px;
}

.action-buttons {
    text-align: center;
}

.action-buttons .el-button {
    width: 120px;
}

</style>