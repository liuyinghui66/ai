<template>
    <div class="navbar">
        <div class="back-btn" @click="goBack">
            <el-icon>
                <ArrowLeft />
            </el-icon>
        </div>
        <div class="title">倍倍医生</div>
        <div class="more-btn">
            <el-icon>
                <More />
            </el-icon>
        </div>
    </div>

    <div class="container">
        <div class="chat-container" ref="chatRef">
            <div
                v-for="(msg, index) in messages"
                :key="index"
                :class="['message-wrapper', msg.type === 'user' ? 'user-flow' : 'ai-flow']"
            >
                <!-- 医生选择卡片 -->
                <div
                    v-if="msg.standalone && msg.contentType === 'doctor'"
                    class="standalone-card doctor-selector-card"
                >
                    <div class="scene-title">医生选择</div>
                    <DoctorForm
                        :doctors="msg.doctor.doctors"
                        :title="msg.doctor.title"
                        @select="handleDoctorSelect($event, msg)"
                    />
                </div>

                <!-- 普通消息 -->
                <div
                    v-else
                    :class="['message-item', msg.type + '-message-item']"
                >
                    <div :class="['message', msg.type + '-message']">
                        <div v-html="msg.content"></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 固定在底部的开始按钮 -->
        <button
            class="fixed-start-btn"
            :class="{ disabled: !doctorSubmitted, active: doctorSubmitted }"
            @click="handleNextStep"
        >
            {{ doctorSubmitted ? '开始' : '请先选择并提交医生' }}
        </button>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, More } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import config from '@/config'
import DoctorForm from '@/components/DoctorForm.vue'
import wsManager from '@/utils/wsManager.js' // 全局 WebSocket 管理器

const router = useRouter()

// ======================================
// ✅ 状态变量
// ======================================
const messages = ref([])
const doctorSubmitted = ref(false)

// 存储监听函数，便于卸载
const messageListener = (event) => {
    if (event.type === 'message') {
        handleMessage(event.data)
    } else if (event.type === 'open') {
        console.log('WebSocket 已连接（医生选择页）')
        insertDoctorRecommendation()
    }
}

// ======================================
// ✅ 页面挂载：注册全局 WebSocket 监听
// ======================================
onMounted(() => {
    const token = JSON.parse(localStorage.getItem('access_token'))
    const tokenValue = token?.value?.startsWith('Bearer ')
        ? token.value.split(' ')[1]
        : token?.value || ''

    // 如果未连接，发起连接
    if (!wsManager.isConnected && tokenValue) {
        wsManager.connect(config.wsBaseUrl + config.conversationWs, tokenValue)
    } else if (wsManager.isConnected) {
        // 已连接，触发 open 模拟
        messageListener({ type: 'open' })
    }

    // 注册本页监听
    wsManager.addListener(messageListener)
})

// ======================================
// ✅ 页面卸载：移除监听
// ======================================
onUnmounted(() => {
    wsManager.removeListener(messageListener)
})

// ======================================
// ✅ 处理 WebSocket 消息
// ======================================
const handleMessage = (data) => {
    try {
        switch (data.type) {
            case 'start':
                const content = data.data?.content
                if (!content) break
                try {
                    const agentData = JSON.parse(content)
                    const steps = agentData.steps || []
                    const finalAnswer = agentData.finalAnswer || ''
                    messages.value.push({
                        id: Date.now(),
                        type: 'agent',
                        steps,
                        finalAnswer
                    })
                } catch (e) {
                    console.warn('解析 agent 数据失败', e)
                }
                break

            case 'stream':
                const streamContent = data.data?.content
                if (typeof streamContent !== 'string') break
                const contentText = streamContent.replace(/\\n/g, '\n').trim()

                const lastMsg = messages.value[messages.value.length - 1]
                if (lastMsg && lastMsg.type === 'ai' && !lastMsg.isThinking) {
                    lastMsg.content += contentText
                }
                break

            default:
                console.log('未知消息类型', data.type)
        }
    } catch (e) {
        console.error('处理 WebSocket 消息失败', e)
    }
}

// ======================================
// ✅ 插入医生选择卡片
// ======================================
const insertDoctorRecommendation = async () => {
    try {
        const userId = localStorage.getItem('userId')
        if (!userId) {
            throw new Error('用户ID未找到')
        }

        const url = `${config.apiBaseUrl}${config.getHcpByUserId}`.replace('{user_id}', userId)
        const token = JSON.parse(localStorage.getItem('access_token'))
        const tokenValue = token?.value?.startsWith('Bearer ')
            ? token.value.split(' ')[1]
            : token?.value || ''

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${tokenValue}`
            }
        })

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const backendDoctors = await response.json()

        const formattedDoctors = backendDoctors.map(doctor => ({
            id: doctor.id,
            name: doctor.name,
            position: doctor.position,
            hospital: doctor.hospital,
            hospitalLevel: doctor.hospitalLevel,
            department: doctor.department,
            specialty: `${doctor.major}（擅长${doctor.style}）`,
            gender: doctor.gender,
            age: doctor.age,
            phone: doctor.phone,
            style: doctor.style,
            avatar: doctor.avatar || null
        }))

        messages.value.push({
            id: 'doctor_' + Date.now(),
            type: 'ai',
            contentType: 'doctor',
            standalone: true,
            doctor: { doctors: formattedDoctors }
        })
    } catch (error) {
        console.error('获取医生列表失败:', error)
        messages.value.push({
            type: 'ai',
            content: '抱歉，暂时无法加载医生信息，请稍后再试。'
        })
    }
}

// ======================================
// ✅ 处理医生选择（仅保存，不发送）
// ======================================
const handleDoctorSelect = (selectedDoctor, msg) => {
    const contextJson = sessionStorage.getItem('doctorChatContext')
    const context = contextJson ? JSON.parse(contextJson) : {}

    const updatedContext = {
        ...context,
        doctor_id: selectedDoctor.id,
        doctor_name: selectedDoctor.name,
        doctor_info: {
            position: selectedDoctor.position,
            hospital: selectedDoctor.hospital,
            department: selectedDoctor.department,
            specialty: selectedDoctor.specialty,
            avatar: selectedDoctor.avatar
        }
    }

    // 仅保存到 sessionStorage
    sessionStorage.setItem('doctorChatContext', JSON.stringify(updatedContext))
    doctorSubmitted.value = true
}

// ======================================
// ✅ 点击“开始”按钮：发送消息 + 跳转
// ======================================
const handleNextStep = () => {
    const contextJson = sessionStorage.getItem('doctorChatContext')
    const context = contextJson ? JSON.parse(contextJson) : {}

    if (!context.doctor_id) {
        ElMessage.warning('请先选择一位医生')
        return
    }

    // 构造提交数据
    const startPayload = {
        type: 'form_submit',
        data: context
    }

    // 发送消息（确保已连接）
    if (wsManager.isConnected) {
        wsManager.send(startPayload)
    } else {
        console.warn('WebSocket 未连接，无法发送 form_submit')
        // 可选择：缓存消息，连接后重发
    }

    // 跳转页面
    router.push('/ai-sales-assistant')
}

// ======================================
// ✅ 返回上一页
// ======================================
const goBack = () => {
    window.history.back()
}
</script>

<style scoped>
.navbar {
    height: 70px;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #4d5d8e;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    border-bottom: 1px solid #eee;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
}

.navbar .back-btn,
.navbar .more-btn {
    width: 32px;
    height: 32px;
    display: flex;
    justify-content: center;
    align-items: center;
    color: white;
    cursor: pointer;
}

.navbar .title {
    font-size: 16px;
    color: white;
}

.container {
    width: 100%;
    background-color: white;
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-height: 100vh;
}

.chat-container {
    max-height: calc(100vh - 140px);
    width: 100%;
    overflow-y: auto;
    flex: 1;
    padding-left: 20px;
    padding-right: 20px;
    padding-bottom: 140px;
    box-sizing: border-box;
    background-color: white;
    display: flex;
    flex-direction: column;
    gap: 10px;
    position: relative;
}

.message-wrapper {
    display: flex;
    margin-bottom: 10px;
    gap: 12px;
}

.standalone-card {
    width: 100%;
    padding: 0 16px;
    box-sizing: border-box;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    margin-top: 80px;
}

.standalone-card > * {
    max-width: 480px;
    width: 90%;
    text-align: center;
}

.message-item {
    display: flex;
    align-items: flex-start;
    width: 100%;
    margin: 8px 0;
}

.ai-message-item {
    justify-content: flex-start;
}

.user-message-item {
    justify-content: flex-end;
}

.message {
    max-width: 85%;
    border-radius: 6px;
    position: relative;
    animation: fadeIn 0.3s ease-out;
    word-wrap: break-word;
    overflow-wrap: break-word;
    font-size: 12px;
    padding: 6px 12px;
    line-height: 1.1;
    margin: 5px;
}

.user-message {
    background-color: #4d5d8e;
    color: white;
    border-bottom-right-radius: 4px;
}

.ai-message {
    background-color: white;
    border: 1px solid #e0e0e0;
    border-bottom-left-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.agent-message {
    border: 1px solid #d0d8f0;
    border-bottom-left-radius: 4px;
}

.scene-title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin: 20px 0 10px;
    text-align: center;
}

.fixed-start-btn {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #4d5d8e;
    color: white;
    width: 90%;
    max-width: 400px;
    padding: 12px 0;
    text-align: center;
    border-radius: 30px;
    font-size: 16px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    cursor: pointer;
    z-index: 1001;
    transition: background-color 0.3s ease;
}

.fixed-start-btn.disabled {
    color: #ccc;
    box-shadow: none;
    cursor: not-allowed;
}

@media (max-height: 500px) {
    .fixed-start-btn {
        bottom: 10px;
        font-size: 15px;
        padding: 10px 0;
    }
}
</style>