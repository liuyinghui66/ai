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
        <!-- 聊天容器 -->
        <div class="chat-container" ref="chatRef">
            <div v-for="(msg, index) in messages" :key="index"
                :class="['message-wrapper', msg.type === 'user' ? 'user-flow' : 'ai-flow']">

                <!-- 主题选择表单 -->
                <div v-if="msg.standalone && msg.contentType === 'form'" class="standalone-card suggestion-form-card">
                    <!-- 新增标题 -->
                    <div class="scene-title">
                        场景选择
                    </div>
                    <SceneForm :options="msg.form.options" 
                        @select="handleFormSubmit($event, msg)" />
                </div>

                <!-- 普通消息 -->
                <div v-else :class="['message-item', msg.type + '-message-item']">
                    <div :class="['message', msg.type + '-message']">
                        <div v-html="msg.content"></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 固定按钮 -->
        <div class="fixed-next-btn" :class="{ disabled: !formSubmitted, active: formSubmitted }"
            @click="formSubmitted ? handleNextStep() : null">
            {{ formSubmitted ? '下一步' : '请先选择并提交主题' }}
        </div>
    </div>
</template>

<script setup>
import { ArrowLeft, More } from '@element-plus/icons-vue'
import { ref, onMounted, onUnmounted } from 'vue'; // 👈 添加 onUnmounted
import config from "@/config";
import SceneForm from '@/components/SceneForm.vue';
import { useRouter } from 'vue-router'
import wsManager from '@/utils/wsManager.js';

const router = useRouter()

// ======================================
// ✅ 状态与数据
// ======================================
const messages = ref([]);
const formOptions = ref([]);
const currentConversationId = ref('');
const currentWebSocket = ref(null); // 可保留用于判断状态
const formSubmitted = ref(false);
const isMounted = ref(true);
// 存储本页监听函数引用，便于卸载时移除
const messageListener = (event) => {
    if (event.type === 'message') {
        handleMessage(event.data);
    } else if (event.type === 'open') {
        console.log("WebSocket 已连接(主题)");
        insertSuggestionForm(); // 连接后插入表单
    }
};

// ======================================
// ✅ 初始化：挂载时注册监听
// ======================================
onMounted(() => {
    isMounted.value = true;
    const token = JSON.parse(localStorage.getItem('access_token'));
    const tokenValue = token.value.startsWith('Bearer ') ? token.value.split(' ')[1] : token.value;

    // 🔥 使用全局管理器连接（只调用一次，多个页面共用）
    if (!wsManager.isConnected) {
        wsManager.connect(config.wsBaseUrl + config.conversationWs, tokenValue);
    } else {
        // 如果已连接，立即触发一次 open 通知
        messageListener({ type: 'open' });
    }

    // 注册本页面监听
    wsManager.addListener(messageListener);

    // 保存引用以便后续发送消息
    currentWebSocket.value = wsManager;
});

// ======================================
// ✅ 卸载时清理监听
// ======================================
onUnmounted(() => {
    wsManager.removeListener(messageListener);
    isMounted.value = false;
});

// ======================================
// ✅ 统一处理 WebSocket 消息（替代原来的 onmessage）
// ======================================
const handleMessage = (data) => {
    try {
        if (data.session_id) {
            currentConversationId.value = data.session_id;
        }

        switch (data.type) {
            case "start":
                const content = data.data?.content;
                if (!content) break;

                try {
                    const agentData = JSON.parse(content);
                    const steps = agentData.steps || [];
                    const finalAnswer = agentData.finalAnswer || "";

                    messages.value.push({
                        id: Date.now(),
                        type: 'agent',
                        steps: steps,
                        finalAnswer: finalAnswer
                    });
                } catch (e) {
                    console.warn("解析 agent 数据失败", e);
                }
                break;

            case "stream":
                const streamContent = data.data?.content;
                if (!streamContent || typeof streamContent !== 'string') break;

                const contentText = streamContent.replace(/\\n/g, '\n').trim();

                const lastMsg = messages.value[messages.value.length - 1];
                if (lastMsg && lastMsg.type === 'ai' && !lastMsg.isThinking) {
                    lastMsg.content += contentText;
                }
                break;

            default:
                console.log("未知消息类型", data.type);
        }
    } catch (e) {
        console.error("处理消息失败", e);
    }
};

// ======================================
// ✅ 获取培训主题并插入表单
// ======================================
const fetchTrainingThemes = async () => {
    try {
        const url = `${config.apiBaseUrl}${config.getAllThemes}`;
        const token = JSON.parse(localStorage.getItem('access_token'));
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token.value}`
            },
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);

        const backendData = await response.json();
        let themes = [];

        if (Array.isArray(backendData)) {
            themes = backendData
                .filter(theme => theme && theme.id && theme.name)
                .map(theme => ({
                    id: theme.id,
                    title: theme.name,
                    json_content: theme.json_content
                }));
        } else if (typeof backendData === 'object' && backendData !== null) {
            if (backendData.id && backendData.name) {
                themes = [{
                    id: backendData.id,
                    title: backendData.name,
                    json_content: backendData.json_content
                }];
            }
        }

        formOptions.value = themes;
        return themes.length > 0;
    } catch (error) {
        console.error('获取培训主题失败:', error);
        return false;
    }
};

const insertSuggestionForm = async () => {
    const success = await fetchTrainingThemes();

    if (!success || formOptions.value.length === 0) {
        messages.value.push({
            type: 'ai',
            content: '暂无可用的培训主题。'
        });
        return;
    }

    messages.value.push({
        id: 'form_' + Date.now(),
        type: 'ai',
        contentType: 'form',
        standalone: true,
        form: {
            options: formOptions.value,
            title: '请选择培训主题'
        }
    });
};

// ======================================
// ✅ 处理表单提交（向后端反馈选择）
// ======================================
const handleFormSubmit = (selectedData, msg) => {
    if (!isMounted.value) return;

    if (!selectedData || !selectedData.id) {
        console.warn("无效的选择", selectedData);
        return;
    }

    // 👇 读取已有上下文（可能已有 doctor，但通常不会）
    const contextJson = sessionStorage.getItem('doctorChatContext');
    const context = contextJson ? JSON.parse(contextJson) : {};

    // 👇 合并主题信息
    const updatedContext = {
        ...context,
        theme_id: selectedData.id,
        theme_title: selectedData.title,
        json_content: selectedData.json_content,
        questions: selectedData.questions,
        // session_id: currentConversationId.value
    };
        
    // 👇 保存回 sessionStorage
    sessionStorage.setItem('doctorChatContext', JSON.stringify(updatedContext));
    formSubmitted.value = true;
};

const goBack = () => {
    window.history.back();
};

const handleNextStep = () => {
    router.push('/doctor');
};
</script>

<style scoped>
/* 顶部导航栏 */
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

.header-title {
    font-size: 16px;
    flex: 1;
    text-align: center;
    /* 文字居中 */
}

.user-avatar {
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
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
    /* 居中内容 */
    align-items: center;
    /* 垂直居中 */
    flex-direction: column;
    /* 垂直排列 */
    margin-top: 80px;
}

.standalone-card>* {
    max-width: 480px;
    width: 90%;
    text-align: center;
}

/* 消息项布局 */
.message-item {
    display: flex;
    align-items: flex-start;
    width: 100%;
    margin: 8px 0;
}

/* AI消息布局 */
.ai-message-item {
    justify-content: flex-start;
}

/* 用户消息布局  */
.user-message-item {
    justify-content: flex-end;
}

/* 头像通用样式 */
.avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    flex-shrink: 0;
    border: 2px solid #e0e0e0;
    background: #f5f5f5;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

/* AI头像位置 */
.ai-avatar {
    margin-right: 12px;
}

/* 用户头像位置 */
.user-avatar {
    margin-left: 12px;
}

.message {
    max-width: 85%;
    /* 限制最大宽度 */
    border-radius: 6px;
    position: relative;
    animation: fadeIn 0.3s ease-out;
    word-wrap: break-word;
    /* 允许长单词换行 */
    overflow-wrap: break-word;
    /* 允许长单词换行 */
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

.agent-section {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px dashed #d0d8f0;
}

.agent-section-title {
    color: #6d79a0;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
}

/* 场景选择标题 */
.scene-title {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin: 20px 0 10px;
    text-align: center;
}

/* 固定在底部的下一步按钮 */
.fixed-next-btn {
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

    /* 避免被输入法或弹窗遮挡 */
    @media (max-height: 500px) {
        bottom: 10px;
        font-size: 15px;
        padding: 10px 0;
    }
}

.fixed-next-btn.disabled {
    /* background-color: #ccc; */
    color: #ccc;
    box-shadow: none;
    cursor: not-allowed;
}

.fixed-next-btn:active {
    background-color: #3a4a7b;
}
</style>