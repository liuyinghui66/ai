<!-- src/views/Login.vue -->
<template>
    <div class="medical-login-container">
        <!-- 登录表单区域 -->
        <div class="login-card">
            <div class="brand-area">
                <h1 class="logo">医药AI销售助手</h1>
                <p class="slogan">智能赋能医药销售，合规高效触达</p>
            </div>

            <!-- 登录表单：使用 Element Plus 组件 -->
            <el-form :model="loginForm" label-width="50px" @submit.prevent="handleLogin">
                <el-form-item label="账号">
                    <el-input v-model="loginForm.account" placeholder="请输入工号/邮箱" :disabled="isSubmitting"
                        @keyup.enter="handleLogin" />
                </el-form-item>

                <el-form-item label="密码">
                    <el-input :type="showPassword ? 'text' : 'password'" v-model="loginForm.password"
                        placeholder="请输入密码" :disabled="isSubmitting" @keyup.enter="handleLogin">
                        <template #suffix>
                            <span class="toggle-password" @click="togglePasswordVisibility"
                                :class="{ 'disabled': isSubmitting }">
                                {{ showPassword ? '隐藏' : '显示' }}
                            </span>
                        </template>
                    </el-input>
                </el-form-item>

                <div class="link-group">
                    <a href="#" class="forgot-link" @click.prevent="handleForgotPassword" :disabled="isSubmitting">
                        忘记密码？
                    </a>
                </div>

                <el-form-item>
                    <el-button type="primary" native-type="submit" class="login-btn" :disabled="isSubmitting">
                        <span v-if="!isSubmitting">智能登录</span>
                        <span v-else class="loading-icon">→</span>
                    </el-button>
                </el-form-item>
            </el-form>

            <!-- 底部合规与辅助信息 -->
            <div class="footer-info">
                <p class="compliance">备案号：XXX-XXXXXX 合规声明：遵循医药行业数据安全规范</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
// 引入你封装的登录 API
import { login } from '@/api/login'

const router = useRouter()

// 表单数据
const loginForm = reactive({
    account: '',
    password: ''
})

// 模拟登录返回的成功数据
const loginBack = {
    code: 200,
    message: '请求成功',
    data: {
        token: 'fake-jwt-token-123456', // 模拟 token
        role: ['admin'] // 可以模拟角色
    }
}
// 登录失败的响应
const loginFail = {
    code: 400,
    message: '账号或密码错误',
    data: {}
}
// 提交状态
const isSubmitting = ref(false)
// 控制密码可见性
const showPassword = ref(false)
const togglePasswordVisibility = () => {
    showPassword.value = !showPassword.value
}
// 登录处理函数
const handleLogin = async () => {
    if (isSubmitting.value) return
    isSubmitting.value = true
    try {
        // 模拟登录逻辑
        const { account, password } = loginForm

        let res
        if (account === 'admin' && password === '123456') {
            res = loginBack // 登录成功
        } else {
            res = loginFail // 登录失败
        }

        if (res.code === 200) {
            console.log('登录成功，token：', res.data.token)
            sessionStorage.setItem('token', res.data.token)
            sessionStorage.setItem('isLogin', 'true')
            sessionStorage.setItem('role', JSON.stringify(res.data.role))
            sessionStorage.setItem('username', account);
            router.push('/home')
        } else {
            alert(res.message || '账号或密码错误！')
        }
    } catch (error) {
        console.error('请求出错：', error)
        alert('网络错误，请稍后重试')
    } finally {
        isSubmitting.value = false
    }
}


// 忘记密码处理
const handleForgotPassword = () => {
    alert('请联系企业管理员重置密码，或通过企业邮箱自助重置～')
}
</script>

<style scoped>
/* 页面整体容器 */
.medical-login-container {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    width: 100%;
    height: 100vh;
    background: linear-gradient(135deg, #95a7f7 20%, #a274cf 80%);
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
}

/* 登录卡片样式 */
.login-card {
    width: 420px;
    background-color: #fff;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    padding: 30px 10px;
}

/* 品牌区域样式 */
.brand-area {
    text-align: center;
    margin-bottom: 25px;
}

.logo {
    font-size: 24px;
    color: #006699;
    margin-bottom: 8px;
    font-weight: 600;
}

.slogan {
    font-size: 14px;
    color: #666;
}

/* 表单组样式 */
.el-form-item {
    margin-bottom: 20px;
}

.el-form-item label {
    color: #333;
    font-size: 14px;
}

/* Element Plus 输入框样式覆盖 */
:deep(.el-input__wrapper) {
    border-radius: 6px;
    box-shadow: none;
    border: 1px solid #ccc;
}

:deep(.el-input__wrapper:hover) {
    border-color: #007bff;
}

:deep(.el-input__wrapper:focus) {
    border-color: #007bff;
    box-shadow: 0 0 0 1px #007bff;
}

:deep(.el-input__inner) {
    font-size: 14px;
}

:deep(.el-input.is-disabled .el-input__wrapper) {
    background-color: #f5f5f5;
    cursor: not-allowed;
}

/* 密码切换按钮样式（覆盖 Element Plus suffix 插槽） */
.toggle-password {
    color: #007bff;
    cursor: pointer;
    font-size: 14px;
}

.toggle-password:hover {
    text-decoration: underline;
}

.toggle-password.disabled {
    color: #999;
    cursor: not-allowed;
}

/* 链接组（忘记密码） */
.link-group {
    margin-bottom: 25px;
    text-align: right;
}

.forgot-link {
    color: #007bff;
    text-decoration: none;
    font-size: 14px;
    cursor: pointer;
}

.forgot-link:hover {
    text-decoration: underline;
}

.forgot-link:disabled {
    color: #999;
    cursor: not-allowed;
    text-decoration: none;
}

/* 登录按钮样式（覆盖 el-button） */
.login-btn {
    width: 100%;
    padding: 12px 0;
    background: linear-gradient(90deg, #007bff 0%, #0056b3 100%);
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 16px;
    cursor: pointer;
    transition: opacity 0.3s ease;
}

.login-btn:hover {
    opacity: 0.9;
}

.login-btn:disabled {
    background: linear-gradient(90deg, #8cc5ff 0%, #5ba0ff 100%);
    cursor: not-allowed;
}

/* 提交中简单动效 */
.loading-icon {
    display: inline-block;
    animation: btnLoading 0.8s infinite linear;
}

@keyframes btnLoading {
    0% {
        transform: translateX(-5px);
    }

    50% {
        transform: translateX(5px);
    }

    100% {
        transform: translateX(-5px);
    }
}

/* 底部信息样式 */
.footer-info {
    text-align: center;
    margin-top: 20px;
}

.compliance {
    font-size: 12px;
    color: #999;
}
</style>