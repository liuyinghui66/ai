<template>
    <div class="container">
        <div class="header">
            <!-- <el-icon :size="34" class="his-icon" @click="toggleHistoryPanel">
                <ChatLineRound />
            </el-icon> -->
            <div class="header-title">会议问询</div>
            <el-icon :size="34" class="entry-icon" @click="handlePlusClick">
                <Plus />
            </el-icon>
        </div>

        <div class="chat-container" id="chatContainer" ref="chatRef">
            <div v-for="(msg, index) in messages" :key="index" :class="[
                'message-item',
                msg.type === 'user' ? 'user-message-item' : 'ai-message-item'
            ]">
                <!-- AI 头像（历史 & 实时，包含 ai/agent/thinking） -->
                <div v-if="msg.type === 'agent' || msg.type === 'ai'" class="avatar ai-avatar">
                    <img src="@/assets/ai.jpg" alt="AI">
                </div>

                <!-- 消息内容 -->
                <div :class="['message', msg.type + '-message']">
                    <div v-if="msg.isThinking" class="thinking-bubble">
                        {{ msg.content }}
                        <div class="typing-indicator">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    </div>
                    <div v-else>
                        <div v-if="msg.type !== 'agent' && msg.type !== 'thinking'">
                            <div v-html="msg.content"></div>
                        </div>

                        <div class="agent-container">
                            <div v-if="msg.type === 'agent'">
                                <div v-for="(step, stepIndex) in msg.steps" :key="stepIndex" class="agent-step">
                                    <div class="agent-section" v-if="step.type === 'thinking'">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Check />
                                            </el-icon> 思考步骤
                                        </div>
                                        <div class="reasoning" v-html="step.content"></div>
                                    </div>
                                    <div class="agent-section" v-if="step.type === 'tool_call'">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Check />
                                            </el-icon> 工具调用
                                        </div>
                                        <div class="tool-call" v-html="step.content"></div>
                                    </div>
                                    <div class="agent-section" v-if="step.type === 'tool_response'">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Check />
                                            </el-icon> 工具响应
                                        </div>
                                        <div class="tool-response" v-html="step.content"></div>
                                    </div>
                                </div>

                                <div v-if="msg.finalAnswer">
                                    <div class="final-msg" v-html="msg.finalAnswer"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- <div class="speak-icon-container" v-if="msg.type === 'ai' || msg.type === 'agent'">
                        <el-icon class="speak-icon">
                            <VideoPlay />
                        </el-icon>
                    </div> -->
                </div>

                <!-- 用户头像 -->
                <div v-if="msg.type === 'user'" class="avatar user-avatar">
                    <img src="@/assets/user.jpg" alt="User">
                </div>
            </div>
        </div>

        <ChatInput v-model="userInput" :is-sending="isSending" @send="handleSendMessage"
            @voice-recorded="onVoiceRecorded" />

        <!-- 历史对话栏 -->
        <div class="history-panel" :class="{ 'active': showHistoryPanel }">
            <h2 style="color: #95a7f7">历史对话</h2>
            <div v-for="(session, index) in historySessions" :key="session.sessionId" class="history-item"
                @click="fetchSessionMessages(session.sessionId)">
                <p>{{ session.title }} <span class="session-date">{{ session.startedAt }}</span></p>
            </div>
            <div v-if="historyLoading" class="history-loading">加载中..</div>
            <div v-else-if="!historyHasMore && historySessions.length > 0" class="history-end">没有更多了</div>
            <div ref="historySentinel" class="history-sentinel" style="height: 1px;"></div>
        </div>
    </div>
    <BottomTab />
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { Check, Plus, User, VideoPlay } from '@element-plus/icons-vue';
import config from "@/config";
import BottomTab from '../components/BottomTab.vue';
import { ElMessageBox } from 'element-plus';
import ChatInput from '../components/ChatInput.vue';
let currentThinkingId = null;
const handlePlusClick = () => {
    ElMessageBox.confirm(
        '是否开启新对话？',
        '确认',
        {
            confirmButtonText: '是',
            cancelButtonText: '否',
            type: 'warning',
        }
    ).then(() => {
        window.location.reload();
    }).catch(() => {

    });
};

const username = ref('');
const showHistoryPanel = ref(false);
const historySessions = ref([]); // 存储历史对话记录
const currentConversationId = ref('');
let currentAgentId = ref('');
const chatRef = ref(null);

// ====== 新增：历史会话分页状态 ======
const historyPage = ref(1);
const historyPageSize = 10;
const historyHasMore = ref(true);
const historyLoading = ref(false);
const historySentinel = ref(null);
let historyObserver = null;

// ====== 新增：历史消息分页状态 ======
const activeSessionId = ref('');   // 当前查看的会话
const messagesPage = ref(1);       // 1 表示“最新一页”
const messagesPageSize = 20;
const messagesHasMore = ref(true); // 是否还有更早消息
const messagesLoading = ref(false);

const scrollToBottom = () => {
    nextTick(() => {
        if (chatRef.value) {
            chatRef.value.scrollTop = chatRef.value.scrollHeight;
        }
    });
};
const onVoiceRecorded = async (audioData) => {
  console.log('🎤 收到录音，准备上传:', audioData);
  const recognizedText = await uploadAudioAndGetText(audioData.blob, audioData.mimeType);
  
  if (recognizedText) {
    // ✅ 把识别出的文字当作用户输入，发送出去
    handleSendMessage(recognizedText); 
  }
};

const uploadAudioAndGetText = async (blob, mimeType) => {
  const ext = getExtension(mimeType); // 根据 MIME 类型生成扩展名
  const formData = new FormData();
  formData.append('audio', blob, `voice_${Date.now()}.${ext}`);

  try {
    // 上传音频，后端返回识别结果
    const response = await axios.post('/api/asr/recognize', formData);
    const { text } = response.data;

    if (text && typeof text === 'string' && text.trim()) {
      console.log('✅ 语音识别成功:', text);
      return text.trim();
    } else {
      ElMessage.warning('语音识别为空');
      return null;
    }
  } catch (error) {
    console.error('❌ 语音识别失败:', error);
    ElMessage.error('语音识别失败，请重试');
    return null;
  }
};

// 工具函数：根据 MIME 类型获取扩展名
function getExtension(mimeType) {
  return mimeType.includes('ogg') ? 'ogg' :
         mimeType.includes('webm') ? 'webm' :
         mimeType.includes('mp4') ? 'm4a' :
         mimeType.includes('wav') ? 'wav' : 'bin';
}
onMounted(() => {
    // 获取用户名
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
        username.value = storedUsername;
    }
});

// 响应式数据
const messages = ref([]);
const userInput = ref('');
const isSending = ref(false);
let messageId = 0;
let currentWebSocket = null; // 保存当前WebSocket连接
let heartbeatInterval = null; // 用于存储心跳定时器

// 切换历史对话栏显示
const toggleHistoryPanel = async () => {
    showHistoryPanel.value = !showHistoryPanel.value;
    if (showHistoryPanel.value) {
        // 打开时重置分页并加载第一页
        historyPage.value = 1;
        historyHasMore.value = true;
        await fetchHistorySessions(1, false);
        await nextTick();
        // 设置触底加载
        setupHistoryObserver();
    } else {
        teardownHistoryObserver();
    }
};

// 点击外部隐藏历史栏的处理函数
const handleClickOutside = (e) => {
    if (showHistoryPanel.value) {
        const windowWidth = window.innerWidth;
        const rightAreaStartX = windowWidth * 2 / 3;
        const clickX = e.clientX;
        if (clickX > rightAreaStartX) {
            showHistoryPanel.value = false;
            teardownHistoryObserver();
        }
    }
};

onMounted(() => {
    document.addEventListener('click', handleClickOutside);
    onUnmounted(() => {
        document.removeEventListener('click', handleClickOutside);
    });
});

// ====== 历史会话：分页拉取（支持 append 追加）======
// append：一个布尔值（true 或 false），表示“是否将新数据追加到现有列表末尾”
const fetchHistorySessions = async (page = 1, append = false) => {
    if (historyLoading.value) return;
    if (!historyHasMore.value && append) return;
    historyLoading.value = true;
    try {
        const token = JSON.parse(localStorage.getItem('access_token'));
        const userId = localStorage.getItem('userId'); // 获取用户ID
        const response = await fetch(
            `${config.apiBaseUrl}${config.sessionsApi}?userId=${userId}&page=${page}&pageSize=${historyPageSize}`,
            { headers: { 'Authorization': `Bearer ${token.value}` } }
        );
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        // 解析后端返回数据
        const data = await response.json();
        // 数据映射与格式化
        const mapped = data.map(session => ({
            sessionId: String(session.sessionId),
            title: session.title ? (session.title.length > 20 ? session.title.slice(0, 20) + '...' : session.title) : '',
            startedAt: new Date(session.startedAt).toLocaleString()
        }));

        if (append) {
            historySessions.value.push(...mapped);
            if (mapped.length > 0) historyPage.value = page;
        } else {
            historySessions.value = mapped;
            historyPage.value = 1;
        }

        // 判断是否还有下一页
        historyHasMore.value = mapped.length === historyPageSize;
    } catch (e) {
        console.error('历史对话加载失败', e);
        historyHasMore.value = false;
    } finally {
        historyLoading.value = false;
    }
};

const setupHistoryObserver = () => {
    teardownHistoryObserver();
    if (!historySentinel.value) return;
    const rootEl = document.querySelector('.history-panel');
    historyObserver = new IntersectionObserver((entries) => {
        const [entry] = entries;
        if (!entry.isIntersecting) return;
        if (!historyHasMore.value) return;
        if (historyLoading.value) return;
        // 追加 ↓ 
        fetchHistorySessions(historyPage.value + 1, true);

    }, { root: rootEl, threshold: 0, rootMargin: '0px 0px 200px 0px ' });
    historyObserver.observe(historySentinel.value);
};

const teardownHistoryObserver = () => {
    if (historyObserver) {
        historyObserver.disconnect();
        historyObserver = null;
    }
};

// ====== 历史消息：规范 role => type ======
const normalizeRoleToType = (role) => {
    return (String(role || '').toLowerCase() === 'user') ? 'user' : 'ai';
};

const mapMessagesToUI = (rows) => rows.map(message => ({
    type: normalizeRoleToType(message.role),
    content: message.content,
    createdAt: new Date(message.createdAt).toLocaleString()
}));

const sessionStatus = ref('');
// ====== 获取会话消息（首次 / 切换）======
const fetchSessionMessages = async (sessionId) => {
    currentConversationId.value = sessionId;
    activeSessionId.value = String(sessionId);
    messagesPage.value = 1;           // 最新一页
    messagesHasMore.value = true;
    messagesLoading.value = true;

    try {
        const token = JSON.parse(localStorage.getItem('access_token'));
        const response = await fetch(
            `${config.apiBaseUrl}${config.messagesApi}?sessionId=${activeSessionId.value}&page=1&pageSize=${messagesPageSize}`,
            { headers: { 'Authorization': `Bearer ${token.value}` } }
        );
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();

        const pageData = mapMessagesToUI(data.messages || []);
        messages.value = pageData;  // 覆盖显示最新一页
        messagesHasMore.value = pageData.length === messagesPageSize;
        if (sessionId !== null && sessionId !== undefined) {
            isFirstInputMessage = false;
        };
        sessionStatus.value = data.session_status;

        // 关闭历史面板 & 滚到底部
        showHistoryPanel.value = false;
        teardownHistoryObserver();
        nextTick(scrollToBottom);
    } catch (e) {
        console.error('历史消息加载失败', e);
        messagesHasMore.value = false;
    } finally {
        messagesLoading.value = false;
    }
};

// ====== 聊天区上拉加载更早消息（到顶触发）======
const onChatScroll = async () => {
    const el = chatRef.value;
    if (!el || messagesLoading.value || !messagesHasMore.value || !activeSessionId.value) return;

    // 到顶阈值 50px
    if (el.scrollTop <= 50) {
        messagesLoading.value = true;
        const prevScrollHeight = el.scrollHeight;
        const prevScrollTop = el.scrollTop;

        try {
            const nextPage = messagesPage.value + 1;
            const token = JSON.parse(localStorage.getItem('access_token'));
            const resp = await fetch(
                `${config.apiBaseUrl}${config.messagesApi}?sessionId=${activeSessionId.value}&page=${nextPage}&pageSize=${messagesPageSize}`,
                { headers: { 'Authorization': `Bearer ${token.value}` } }
            );
            if (!resp.ok) throw new Error(resp.statusText);
            const data = await resp.json();

            const pageData = mapMessagesToUI(data.messages || []);
            // 前插更早消息
            messages.value = [...pageData, ...messages.value];

            messagesHasMore.value = pageData.length === messagesPageSize;
            if (messagesHasMore.value) {
                messagesPage.value = nextPage;
            }

            await nextTick();
            const newScrollHeight = el.scrollHeight;
            // 关键：保持位置不跳
            el.scrollTop = newScrollHeight - prevScrollHeight + prevScrollTop;
        } catch (e) {
            console.error('加载更早消息失败', e);
            messagesHasMore.value = false;
        } finally {
            messagesLoading.value = false;
        }
    }
};

// 组件挂载
onMounted(() => {
    fetchHistorySessions(); // 进入页面先准备好会话列表第一页

    nextTick(() => {
        const inputField = document.querySelector('.input-field');
        if (inputField) {
            inputField.focus();
        }
        // 绑定聊天容器滚动监听
        if (chatRef.value) {
            chatRef.value.addEventListener('scroll', onChatScroll, { passive: true });
        }
    });
});

// 添加用户消息
const messagesArriveAtBottom = () => nextTick(scrollToBottom);

const addUserMessage = (message) => {
    messages.value.push({
        id: messageId++,
        type: 'user',
        iconComponent: User,
        content: message
    });
    messagesArriveAtBottom();
};

// 创建Agent消息容器
const createAgentMessageContainer = () => {
    const agentMessage = {
        id: messageId++,
        type: 'agent',
        steps: [],
        finalAnswer: ''
    };
    messages.value.push(agentMessage);
    messagesArriveAtBottom();
    return agentMessage.id;
};

// 添加最终回答
const addFinalAnswer = (agentId, message, error = false) => {
    if (!message) return;
    const agentMessage = messages.value.find(msg => msg.id === agentId);
    if (agentMessage) {
        if (error) {
            agentMessage.finalAnswer = `请求处理失败：${message}`;
        } else {
            agentMessage.finalAnswer += message;
        }
        messagesArriveAtBottom();
    }
};
// 添加思考状态指示器
const addThinkingIndicator = () => {
    const indicatorId = Date.now(); // 使用时间戳作为唯一 ID
    messages.value.push({
        id: indicatorId,
        type: 'ai',
        isThinking: true // 标记为“思考中”状态，用于 CSS 区分
    });
    messagesArriveAtBottom();
    return indicatorId;
};
const removeThinkingIndicator = (indicatorId) => {
    const index = messages.value.findIndex(msg => msg.id === indicatorId);
    if (index !== -1) {
        messages.value.splice(index, 1);
        messagesArriveAtBottom();
    }
};


const token = JSON.parse(localStorage.getItem('access_token'));
const tokenValue = token.value.startsWith('Bearer ') ? token.value.split(' ')[1] : token.value;
const ws = new WebSocket(`${config.wsBaseUrl}${config.meetingInquiryWs}?token=${tokenValue}`);
currentWebSocket = ws;

ws.onopen = () => {
    console.log("会议问询的WebSocket连接已建立");
};

// 心跳机制
const startHeartbeat = () => {
    heartbeatInterval = setInterval(() => {
        if (currentWebSocket && currentWebSocket.readyState === WebSocket.OPEN) {
            currentWebSocket.send(JSON.stringify({ type: "ping" })); // 发送心跳消息
        }
    }, 30000); // 每30秒发送一次心跳
};
startHeartbeat();

let isFirstInputMessage = true;
const sendWebSocketMessage = (msgType, content) => {
    try {
        const requestData = {
            type: msgType,
            data: {
                [msgType = "input"]: content
            },
            // 只有第一次发送 input 时不携带 session_id
            session_id: (msgType === "input" && isFirstInputMessage) ? undefined : currentConversationId.value
        };

        if (msgType === "input" && isFirstInputMessage) {
            isFirstInputMessage = false;
        }

        ws.send(JSON.stringify(requestData));
    } catch (e) {
        console.error("处理WebSocket消息发送失败", e);
    }
};

const handleSendMessage = () => {
    isSending.value = true;
    const message = userInput.value.trim();
    if (!message || !isSending.value) return;
    addUserMessage(message);
    currentThinkingId = addThinkingIndicator();
    currentAgentId = createAgentMessageContainer();
    try {
        let msgType;
        msgType = "input";
        sendWebSocketMessage(msgType, message);
        userInput.value = "";
    } catch (e) {
        console.error("处理WebSocket消息失败", e);
    }finally {
        isSending.value = false;
    }
};

ws.onmessage = (event) => {
    try {
        const data = JSON.parse(event.data);

        if (data.session_id) {
            currentConversationId.value = data.session_id;
        }
        switch (data.type) {
            case "start":
                const content = data.data.content;
                const agentData = JSON.parse(content);
                const steps = agentData.steps;
                const finalAnswer = agentData.finalAnswer;

                const newMessage = {
                    id: messageId++,
                    type: 'agent',
                    steps: steps,
                    finalAnswer: finalAnswer
                };

                messages.value.push(newMessage);
                messagesArriveAtBottom();
                break;
            case "stream":
                if (data.data.content) {
                    if (currentThinkingId) {
                        removeThinkingIndicator(currentThinkingId);
                        currentThinkingId = null;
                    }
                    addFinalAnswer(currentAgentId, data.data.content);
                }
                currentConversationId.value = data.session_id;
                break;
            case "interrupt":
                break;
            case "completed":
                console.log("完成", data.data.content);
                break;
            case "error":
                throw new Error(data.data.content);
            default:
                console.log("未知消息类型", data.type);
        }
    } catch (e) {
        console.error("处理WebSocket消息失败", e);
    }
};

ws.onclose = (event) => {
    console.log("WebSocket连接已关闭");
    const thinkingId = addThinkingIndicator();
    removeThinkingIndicator(thinkingId);
};

ws.onerror = (error) => {
    console.error("WebSocket错误", error);
    const thinkingId = addThinkingIndicator();
    removeThinkingIndicator(thinkingId);
    addFinalAnswer(currentAgentId, "WebSocket连接错误", true);
    isSending.value = false;
    currentWebSocket = null;

    nextTick(() => {
        const inputField = document.querySelector(".input-field");
        if (inputField) {
            inputField.focus();
        }
    });
};

// 组件卸载时关闭WebSocket连接
onUnmounted(() => {
    if (currentWebSocket) {
        currentWebSocket.close();
        currentWebSocket = null;
    }
    clearInterval(heartbeatInterval); // 清理心跳定时器
    teardownHistoryObserver();
    if (chatRef.value) {
        chatRef.value.removeEventListener('scroll', onChatScroll);
    }
});

</script>

<style scoped>
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
}

body {
    background-color: #4d5d8e;
    color: #333;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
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


.history-panel {
    position: fixed;
    left: -66.67%;
    top: 0;
    width: 66.67%;
    height: 100%;
    background-color: white;
    padding: 20px;
    transition: left 0.3s ease;
    z-index: 1000;
    overflow-y: auto;
    /* 允许垂直滚动 */
}

.history-panel.active {
    left: 0;
}

.history-item {
    margin: 15px 0;
    padding: 10px;
    /* 添加内边距 */
    border: 1px solid #e0e0e0;
    /* 边框样式 */
    border-radius: 8px;
    /* 圆角 */
    background-color: #f9f9f9;
    /* 背景色 */
    transition: background-color 0.3s;
    /* 背景色过渡 */
}

.history-item:hover {
    background-color: #e7f3ff;
    /* 悬停时的背景色 */
}

.history-loading,
.history-end {
    text-align: center;
    color: #888;
    padding: 10px 0;
    font-size: 13px;
}

.history-loading::after {
    content: '...';
    animation: loadingDots 1.5s steps(3) infinite;
}

@keyframes loadingDots {

    0%,
    33% {
        content: '.';
    }

    66% {
        content: '..';
    }

    100% {
        content: '...';
    }
}

.session-date {
    font-size: 12px;
    /* 时间的字体大小 */
    color: #888;
    /* 时间的颜色 */
}

.header {
    position: sticky;
    top: 0;
    z-index: 100;
    background-color: #4d5d8e;
    color: white;
    padding: 25px;
    text-align: center;
    position: sticky;
    display: flex;
    /* 使用flex布局 */
    justify-content: center;
    /* 水平居中 */
    align-items: center;
    /* 垂直居中（如果需要的话） */
    z-index: 1000;
}


.his-icon {
    position: absolute;
    top: 50%;
    left: 5px;
    transform: translateY(-2%);
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 5px;
}

.his-icon:hover {
    color: #ffd700;
    transform: translateY(-5%) scale(1.15);
}

.entry-icon {
    position: absolute;
    top: 50%;
    right: 5px;
    transform: translateY(-2%);
    cursor: pointer;
    transition: all 0.2s ease;
    padding: 5px;
    font-weight: bold;
}

.entry-icon:hover {
    color: #ffd700;
    transform: translateY(-5%) scale(1.15);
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

.speak-icon-container {
    display: flex;
    align-items: center;
    margin-top: 4px;
    /* 和消息之间留点空隙 */
    padding-left: 2px;
    /* 靠左对齐，但不贴边 */
    min-height: 24px;
    /* 保证高度 */
    color: #999;
    font-size: 18px;
}

.speak-icon {
    font-size: 18px;
    color: #409eff;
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

/* 思考中气泡样式 */
.thinking-bubble {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #666;
    font-style: italic;
    padding: 8px 0;
}

.typing-indicator {
    display: flex;
    gap: 4px;
}

.typing-dot {
    width: 6px;
    height: 6px;
    background-color: #999;
    border-radius: 50%;
    animation: typing 1.4s infinite;
}

.typing-dot:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes typing {

    0%,
    60%,
    100% {
        transform: translateY(0);
    }

    30% {
        transform: translateY(-3px);
    }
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

.tool-call {
    background-color: #e6f0ff;
    border-radius: 8px;
    padding: 12px;
    margin: 8px 0;
    font-family: monospace;
    font-size: 0.9rem;
}

.tool-response {
    background-color: #f0f8ff;
    border-radius: 8px;
    padding: 12px;
    margin: 8px 0;
    border-left: 3px solid #6d79a0;
}

.reasoning {
    background-color: #f8f8f8;
    border-radius: 8px;
    padding: 12px;
    margin: 8px 0;
    font-style: italic;
}

.tool-icon {
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: #6d79a0;
    color: white;
    border-radius: 4px;
    margin-right: 5px;
    font-size: 0.7rem;
}

.agent-step {
    margin-bottom: 15px;
    animation: fadeIn 0.5s ease-out;
}

.final-answer {
    background-color: #e8f5e9;
    border-radius: 8px;
    padding: 12px;
    margin-top: 10px;
    border-left: 3px solid #4caf50;
}

.final-answer-err {
    background-color: #d3a8af;
    border-radius: 8px;
    padding: 12px;
    margin-top: 10px;
    border-left: 3px solid #d70707;
}

.final-title {
    color: #4caf50;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.final-title-err {
    color: #af4c72;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.agent-tag {
    display: inline-block;
    background-color: #6d79a0;
    color: white;
    font-size: 0.7rem;
    padding: 2px 8px;
    border-radius: 10px;
    margin-right: 5px;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes typing {

    0%,
    60%,
    100% {
        transform: translateY(0);
    }

    30% {
        transform: translateY(-5px);
    }
}

.input-container {
    position: absolute;
    width: 100%;
    bottom: 70px;
    left: 0;
    right: 0;
    height: 50px;
    padding: 6px;
    background-color: white;
    border-top: 1px solid #eaeaea;
    display: flex;
    align-items: center;
    gap: 12px;
    box-sizing: border-box;
}

.input-field {
    flex: 1;
    padding: 10px 15px;
    border: 2px solid #e0e0e0;
    border-radius: 30px;
    font-size: 12px;
    outline: none;
    transition: border-color 0.3s;
}

.input-field:focus {
    border-color: #6d79a0;
    box-shadow: 0 0 0 2px rgba(75, 108, 183, 0.2);
}

.send-button {
    background-color: #6d79a0;
    color: white;
    border: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.3s;
}

.header-title {
    font-size: 16px;
    flex: 1;
    text-align: center;
    /* 文字居中 */
}

@media (max-width: 768px) {
    .container {
        height: 100vh;
        max-height: 100vh;
        border-radius: 12px;
    }

    .message {
        max-width: 90%;
        padding: 6px 12px;
        line-height: 1.1;
        margin: 5px;
    }
}
</style>
