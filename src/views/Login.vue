<!-- src/views/Login.vue -->
<template>
    <div class="medical-login-container">
        <!-- 登录表单区域 -->
        <div class="login-card">
            <!-- 品牌区域 -->
            <div class="brand-area">
                <h1 class="logo">医药AI销售助手</h1>
                <p class="slogan">智能赋能医药销售，合规高效触达</p>
            </div>

            <!-- 登录表单 -->
            <el-form :model="loginForm" label-width="50px" @submit.prevent="handleLogin">
                <!-- 账号输入 -->
                <el-form-item label="账号">
                    <el-input
                        v-model="loginForm.account"
                        placeholder="请输入账号"
                        :disabled="isSubmitting"
                        @keyup.enter="handleLogin"
                        clearable
                    >
                        <template #prefix>
                            <el-icon><User /></el-icon>
                        </template>
                    </el-input>
                </el-form-item>

                <!-- 密码输入 -->
                <el-form-item label="密码">
                    <el-input
                        :type="showPassword ? 'text' : 'password'"
                        v-model="loginForm.password"
                        placeholder="请输入密码"
                        :disabled="isSubmitting"
                        @keyup.enter="handleLogin"
                        clearable
                    >
                        <template #prefix>
                            <el-icon><Lock /></el-icon>
                        </template>
                        <template #suffix>
                            <el-icon class="toggle-password" @click="togglePasswordVisibility" :class="{ disabled: isSubmitting }">
                                <View v-if="showPassword" />
                                <Hide v-else />
                            </el-icon>
                        </template>
                    </el-input>
                </el-form-item>

                <!-- 记住我 + 忘记密码 -->
                <div class="options-row">
                    <el-checkbox v-model="rememberMe">记住我</el-checkbox>
                    <a href="#" class="forgot-link" @click.prevent="handleForgotPassword">忘记密码？</a>
                </div>

                <!-- 登录按钮 -->
                <el-form-item>
                    <el-button type="primary" native-type="submit" class="login-btn" :disabled="isSubmitting">
                        <span v-if="!isSubmitting">登 录</span>
                        <span v-else class="loading-icon">→</span>
                    </el-button>
                </el-form-item>
            </el-form>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api/login'
import { setAuthToken } from '@/router'

// 引入 Element Plus 图标组件
import { User, Lock, View, Hide } from '@element-plus/icons-vue'

const router = useRouter()

// 表单数据
const loginForm = reactive({
    account: '',
    password: '',
})

// 提交状态
const isSubmitting = ref(false)
const showPassword = ref(false)
const rememberMe = ref(false)

const togglePasswordVisibility = () => {
    if (isSubmitting.value) return
    showPassword.value = !showPassword.value
}

// 登录处理函数
const handleLogin = async () => {
    if (isSubmitting.value) return
    isSubmitting.value = true

    try {
        const res = await login({
            account: loginForm.account,
            password: loginForm.password,
            rememberMe: rememberMe.value
        })

        if (res.code === 200) {
            console.log('登录成功, token:', res.data.access_token)
            console.log(import.meta.env.VITE_API_BASE_URL)

            const { access_token, roles, name, user_id } = res.data
            const expireTime = Date.now() + (rememberMe.value ? 5 * 24 * 3600 * 1000 : 3600 * 1000)
            const tokenInfo = {
                value: access_token,
                expire: expireTime
            }

            setAuthToken(tokenInfo)
            localStorage.setItem('roles', JSON.stringify(roles))
            localStorage.setItem('username', name)
            localStorage.setItem('userId', String(user_id))

            await router.push('/home')
        } else if (res.code === 403) {
            alert(res.message || '账号或密码错误')
        } else {
            alert(res.message || '登录失败')
        }
    } catch (error) {
        console.error('请求出错', error)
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
.medical-login-container {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    width: 100%;
    height: 100vh;
    background: linear-gradient(135deg, #e6f7ff, #f0f8ff);
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.login-card {
    width: 420px;
    background-color: #fff;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    padding: 40px 30px;
}

.brand-area {
    text-align: center;
    margin-bottom: 32px;
}

.logo {
    font-size: 26px;
    color: #006699;
    margin-bottom: 8px;
    font-weight: 600;
    letter-spacing: -0.5px;
}

.slogan {
    font-size: 14px;
    color: #666;
    opacity: 0.9;
}

.el-form-item {
    margin-bottom: 24px;
}

.el-form-item label {
    color: #333;
    font-size: 14px;
}

/* 输入框样式增强 */
:deep(.el-input__wrapper) {
    border-radius: 8px;
    border: 1px solid #ddd;
    transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
    border-color: #006699;
    box-shadow: 0 0 0 2px rgba(0, 102, 153, 0.1);
}

:deep(.el-input__wrapper:focus) {
    border-color: #006699;
    box-shadow: 0 0 0 2px rgba(0, 102, 153, 0.2);
}

:deep(.el-input__inner) {
    font-size: 14px;
}

:deep(.el-input__prefix-inner),
:deep(.el-input__suffix-inner) {
    display: flex;
    align-items: center;
}

/* 图标颜色统一 */
:deep(.el-input .el-icon) {
    color: #999;
}

:deep(.el-input.is-focus .el-icon),
:deep(.el-input:hover .el-icon) {
    color: #006699;
}

/* 密码切换图标 */
.toggle-password {
    cursor: pointer;
    color: #006699;
    font-size: 16px;
}

.toggle-password:hover {
    opacity: 0.8;
}

.toggle-password.disabled {
    color: #ccc;
    cursor: not-allowed;
}

/* 记住我 + 忘记密码行 */
.options-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-left: 0;
    margin-top: -8px;
    margin-bottom: 16px;
    font-size: 14px;
}

.forgot-link {
    color: #006699;
    text-decoration: none;
    transition: color 0.2s;
}

.forgot-link:hover {
    text-decoration: underline;
}

/* 登录按钮 */
.login-btn {
    width: 100%;
    padding: 14px 0;
    background-color: #006699;
    border-color: #006699;
    color: white;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    letter-spacing: 1px;
    transition: all 0.3s ease;
    box-shadow: 0 2px 6px rgba(0, 102, 153, 0.2);
}

.login-btn:hover:not(:disabled) {
    background-color: #005a88;
    transform: translateY(-1px);
}

.login-btn:disabled {
    background-color: #c0d9ec;
    border-color: #c0d9ec;
    color: #fff;
    cursor: not-allowed;
}

.loading-icon {
    display: inline-block;
    animation: btnLoading 0.8s infinite linear;
}

@keyframes btnLoading {
    0% { transform: translateX(-5px); }
    50% { transform: translateX(5px); }
    100% { transform: translateX(-5px); }
}
</style>