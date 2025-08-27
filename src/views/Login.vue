<template>
    <div class="medical-login-container">
        <!-- 登录表单区域 -->
        <div class="login-card">
            <!-- 顶部品牌与标题 -->
            <div class="brand-area">
                <h1 class="logo">医药AI销售助手</h1>
                <p class="slogan">智能赋能医药销售，合规高效触达</p>
            </div>

            <!-- 登录表单 -->
            <form @submit.prevent="handleLogin">
                <div class="form-group">
                    <label for="account">账号：</label>
                    <input type="text" id="account" v-model="account" placeholder="请输入工号/邮箱" class="input-field"
                        :disabled="isSubmitting" />
                </div>
                <div class="form-group">
                    <label for="password">密码：</label>
                    <div class="password-wrapper">
                        <input :type="showPassword ? 'text' : 'password'" id="password" v-model="password"
                            placeholder="请输入密码" class="input-field" :disabled="isSubmitting" />
                        <span class="toggle-password" @click="showPassword = !showPassword" :disabled="isSubmitting">
                            {{ showPassword ? '隐藏' : '显示' }}
                        </span>
                    </div>
                </div>
                <div class="link-group">
                    <a href="#" class="forgot-link" @click.prevent="handleForgotPassword"
                        :disabled="isSubmitting">忘记密码？</a>
                </div>
                <button type="submit" class="login-btn" :disabled="isSubmitting">
                    <span v-if="!isSubmitting">智能登录</span>
                    <span v-else class="loading-icon">→</span>
                </button>
            </form>

            <!-- 底部合规与辅助信息 -->
            <div class="footer-info">
                <p class="compliance">备案号：XXX-XXXXXX 合规声明：遵循医药行业数据安全规范</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

// 路由实例
const router = useRouter()

// 响应式数据
const account = ref('')
const password = ref('')
const showPassword = ref(false)
const isSubmitting = ref(false) // 控制提交中状态，防止重复点击

// 登录处理函数
const handleLogin = () => {
    isSubmitting.value = true // 点击后立即禁用按钮，防止重复提交

    // 写死账号密码校验（即时响应）
    if (account.value.trim() === 'admin' && password.value.trim() === '123') {
        // 保存登录状态
        sessionStorage.setItem('isLogin', 'true')
        router.push('/home')
    } else {
        alert('账号或密码错误！')
        isSubmitting.value = false
    }
}

// 忘记密码处理（提示逻辑）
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
    padding: 30px 40px;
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
.form-group {
    margin-bottom: 20px;
}

.form-group label {
    display: block;
    margin-bottom: 6px;
    color: #333;
    font-size: 14px;
}

.input-field {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 14px;
    transition: border-color 0.3s ease;
}

.input-field:focus {
    outline: none;
    border-color: #007bff;
}

.input-field:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
}

/* 密码输入框及切换样式 */
.password-wrapper {
    position: relative;
}

.toggle-password {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #007bff;
    cursor: pointer;
    font-size: 14px;
}

.toggle-password:disabled {
    color: #999;
    cursor: not-allowed;
}

/* 链接组（忘记密码） */
.link-group {
    margin-bottom: 25px;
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

/* 登录按钮样式 */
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