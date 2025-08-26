<template>
    <div class="login-container">
        <h2>登录</h2>
        <form @submit.prevent="handleLogin">
            <div>
                <label>账号：</label>
                <input v-model="account" />
            </div>
            <div>
                <label>密码：</label>
                <input v-model="password" type="password" />
            </div>
            <button type="submit">登录</button>
        </form>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const router = useRouter()
const account = ref('')
const password = ref('')

const handleLogin = () => {
    // 模拟
    if (account.value === 'admin' && password.value === '123') {
        sessionStorage.setItem('isLogin', 'true')
        router.push('/home')
    } else {
        alert('账号或密码错误！')
    }
}
</script>