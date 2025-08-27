<!-- MedicineAISales.vue -->
<template>
    <div class="medicine-ai-container">
        <!-- 标题区域 -->
        <div class="header">
            <button class="back-button" @click="goBack">&lt;</button>
            <h2>医药AI销售助手</h2>
            <p>专业医药知识解答与销售辅助</p>
        </div>

        <!-- 对话内容区域 -->
        <div class="chat-box" ref="chatBox">
            <!-- 动态渲染对话记录 -->
            <div v-for="(msg, index) in chatMessages" :key="index"
                :class="['chat-message', msg.isUser ? 'user-message' : 'ai-message']">
                <div class="avatar" :class="{ 'user-avatar': msg.isUser, 'ai-avatar': !msg.isUser }">
                    {{ msg.isUser ? '你' : 'AI' }}
                </div>
                <div class="message-content">
                    {{ msg.text }}
                </div>
            </div>

            <!-- 显示“AI正在输入...”提示 -->
            <div v-if="isTyping" class="chat-message ai-message">
                <div class="avatar ai-avatar">AI</div>
                <div class="message-content typing">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>

        <!-- 输入发送区域 -->
        <div class="input-area">
            <input v-model="inputValue" class="chat-input" placeholder="请输入您的问题（如：某药品功效、销售话术建议...）"
                @keyup.enter="sendMessage" @keyup.esc="clearInput" />
            <button class="send-btn" @click="sendMessage">发送</button>
        </div>
    </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue';

// 聊天消息列表
const chatMessages = ref([]);
// 输入框内容
const inputValue = ref('');
// 是否显示AI打字动画
const isTyping = ref(false);
// 聊天区域的引用
const chatBox = ref(null);

// 滚动到底部
const scrollToBottom = () => {
    nextTick(() => {
        if (chatBox.value) {
            chatBox.value.scrollTop = chatBox.value.scrollHeight;
        }
    });
};

// 发送消息
function sendMessage() {
    const text = inputValue.value.trim();
    if (!text) return;

    // 添加用户消息
    chatMessages.value.push({ text, isUser: true });
    inputValue.value = ''; // 清空输入框
    isTyping.value = true; // 显示AI打字动画

    // 模拟AI回复延迟
    setTimeout(() => {
        isTyping.value = false;
        const reply = getAIResponse(text);
        chatMessages.value.push({ text: reply, isUser: false });
        scrollToBottom();
    }, 800);
}

// 清空输入框
function clearInput() {
    inputValue.value = '';
}

// 模拟AI回复逻辑
function getAIResponse(userText) {
    if (userText.includes('功效') || userText.includes('作用')) {
        return '该药品主要用于缓解感冒症状，如发热、头痛、鼻塞等，具体请遵医嘱。';
    } else if (userText.includes('话术') || userText.includes('怎么推荐')) {
        return '推荐话术：“这款产品经过临床验证，安全有效，很多客户反馈使用后恢复更快，您可以放心推荐给患者。”';
    } else if (userText.includes('副作用')) {
        return '常见副作用包括轻微胃肠道不适，一般不影响继续用药，若症状加重请停药并咨询医生。';
    } else {
        return '已收到您的问题，正在为您整理专业回复...（实际场景可对接真实AI接口返回复杂内容）';
    }
}

// 返回上一页
function goBack() {
    history.back();
}

// ✅ 在组件挂载后绑定事件（虽然这里用@click更合适，但保留说明）
// 实际上我们已经在模板中使用了 @click="goBack"，所以无需手动 addEventListener
// 但如果你坚持用 JS 绑定，可以这样写：
/*
onMounted(() => {
  const backButton = document.querySelector('.back-button');
  if (backButton) {
    backButton.addEventListener('click', goBack);
  }
});
*/
// ⚠️ 不推荐：在 setup 中直接 querySelector，因为 DOM 未生成
</script>

<style scoped>
/* 默认样式：桌面端 */
.medicine-ai-container {
    width: 500px;
    margin: 50px auto;
    border: 1px solid #eaeaea;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    display: flex;
    flex-direction: column;
    max-height: 80vh;
    overflow: hidden;
}

.header {
    padding: 20px;
    background: #f8f9fa;
    border-bottom: 1px solid #eaeaea;
    border-radius: 8px 8px 0 0;
    display: flex;
    align-items: center;
    gap: 10px;
    /* 图标和文字间距 */
}

.back-button {
    background-color: transparent;
    border: none;
    font-size: 20px;
    color: #409eff;
    cursor: pointer;
    padding: 5px;
}

.back-button:hover {
    color: #66b1ff;
}

.header h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #333;
}

.header p {
    margin: 4px 0 0;
    font-size: 14px;
    color: #666;
}

.chat-box {
    height: 400px;
    overflow-y: auto;
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    background-color: #fff;
}

.chat-message {
    display: flex;
    align-items: flex-start;
    gap: 10px;
}

.avatar {
    width: 30px;
    height: 30px;
    line-height: 30px;
    text-align: center;
    border-radius: 50%;
    color: #fff;
    font-size: 14px;
    font-weight: bold;
    flex-shrink: 0;
}

.ai-avatar {
    background-color: #409eff;
}

.user-avatar {
    background-color: #67c23a;
}

.message-content {
    padding: 10px 15px;
    border-radius: 6px;
    max-width: 70%;
    word-wrap: break-word;
    line-height: 1.5;
}

.user-message {
    justify-content: flex-end;
}

.user-message .avatar {
    order: 2;
}

.user-message .message-content {
    background-color: #e1f3d8;
    color: #333;
    margin-left: auto;
}

.ai-message .message-content {
    background-color: #f0f2f5;
    color: #333;
}

/* 打字动画 */
.typing {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
}

.typing span {
    width: 6px;
    height: 6px;
    background-color: #999;
    border-radius: 50%;
    display: inline-block;
    animation: dot-blink 1.4s infinite ease-in-out;
}

.typing span:nth-child(1) {
    animation-delay: 0s;
}

.typing span:nth-child(2) {
    animation-delay: 0.2s;
}

.typing span:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes dot-blink {

    0%,
    60%,
    100% {
        transform: translateY(0);
    }

    30% {
        transform: translateY(-5px);
    }
}

.input-area {
    display: flex;
    padding: 15px;
    border-top: 1px solid #eaeaea;
    background: #fff;
}

.chat-input {
    flex: 1;
    padding: 10px;
    border: 1px solid #dcdcdc;
    border-radius: 4px 0 0 4px;
    outline: none;
    font-size: 14px;
}

.chat-input:focus {
    border-color: #409eff;
}

.send-btn {
    padding: 0 20px;
    background: #409eff;
    color: #fff;
    border: none;
    border-radius: 0 4px 4px 0;
    cursor: pointer;
    font-size: 14px;
}

.send-btn:hover {
    background: #66b1ff;
}

/* ----------- 响应式：手机端适配 (≤ 480px) ----------- */
@media (max-width: 480px) {
    .medicine-ai-container {
        width: 95%;
        margin: 20px auto;
        max-height: 90vh;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .header {
        padding: 16px;
        gap: 8px;
    }

    .header h2 {
        font-size: 16px;
    }

    .header p {
        font-size: 12px;
    }

    .chat-box {
        height: calc(100vh - 200px);
        padding: 10px;
        gap: 8px;
    }

    .message-content {
        padding: 8px 12px;
        font-size: 14px;
        max-width: 75%;
    }

    .typing {
        padding: 6px 10px;
    }

    .input-area {
        padding: 10px;
    }

    .chat-input {
        padding: 8px;
        font-size: 14px;
    }

    .send-btn {
        padding: 0 16px;
        font-size: 14px;
    }
}
</style>