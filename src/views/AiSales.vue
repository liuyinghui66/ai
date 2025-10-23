<template>
    <div class="container">
        <!-- 聊天头部 -->
        <div class="header">
            <el-icon :size="34" class="his-icon" @click="toggleHistoryPanel">
                <ChatLineRound />
            </el-icon>
            <div class="header-title">虚拟医生</div>
            <el-icon :size="34" class="entry-icon" @click="handlePlusClick">
                <Plus />
            </el-icon>
        </div>

        <!-- 聊天容器 -->
        <div class="chat-container" id="chatContainer" ref="chatRef">
            <div v-for="(msg, index) in messages" :key="index"
                :class="['message-wrapper', msg.type === 'user' ? 'user-flow' : 'ai-flow']">
                <!-- 普通消息气泡（用户 / AI / Agent） -->
                <div :class="[
                    'message-item',
                    msg.type === 'user' ? 'user-message-item' : 'ai-message-item'
                ]">
                    <!-- AI/Agent 头像 -->
                    <div v-if="msg.type === 'agent' || msg.type === 'ai'" class="avatar ai-avatar">
                        <img :src="'/images/' + doctorAvatar" alt="AI" class="doctor-avatar" />
                    </div>

                    <!-- 消息内容区 -->
                    <div :class="['message', msg.type + '-message']">
                        <!-- 正在思考状态 -->
                        <div v-if="msg.isThinking" class="thinking-bubble">
                            {{ msg.content }}
                            <div class="typing-indicator">
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                                <div class="typing-dot"></div>
                            </div>
                        </div>
                        <!-- 已完成回复 -->
                        <div v-else>

                            <!-- 雷达图 -->
                            <div v-if="msg.chartType === 'radar'" class="chart-content">
                                <RadarChart :dimension-data="msg.chartData.dimensionData"
                                    :average-score="msg.chartData.averageScore" />
                            </div>

                            <!-- 普通文本内容 -->
                            <div v-else-if="msg.content" v-html="msg.content"></div>

                            <!-- Agent 多步骤推理（思考/工具调用/响应） -->
                            <div v-if="msg.type === 'agent'" class="agent-container">
                                <div v-for="(step, stepIndex) in msg.steps" :key="stepIndex" class="agent-step">
                                    <div v-if="step.type === 'thinking'" class="agent-section reasoning-section">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Check />
                                            </el-icon> 思考步骤
                                        </div>
                                        <div class="reasoning" v-html="step.content"></div>
                                    </div>

                                    <div v-else-if="step.type === 'tool_call'" class="agent-section tool-call-section">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Link />
                                            </el-icon> 工具调用
                                        </div>
                                        <div class="tool-call" v-html="step.content"></div>
                                    </div>

                                    <div v-else-if="step.type === 'tool_response'"
                                        class="agent-section tool-response-section">
                                        <div class="agent-section-title">
                                            <el-icon>
                                                <Checked />
                                            </el-icon> 工具响应
                                        </div>
                                        <div class="tool-response" v-html="step.content"></div>
                                    </div>
                                </div>

                                <!-- 最终回答 -->
                                <div v-if="msg.finalAnswer" class="final-msg" v-html="msg.finalAnswer"></div>
                            </div>
                        </div>
                        <!-- <div v-if="!msg.isThinking && (msg.type === 'ai' || msg.type === 'agent' || msg.type === 'user')"
                            class="videoplay-icon-wrapper">
                            <el-icon class="videoplay-icon" @click="handleSpeak(msg)">
                                <VideoPlay />
                            </el-icon>
                        </div> -->
                    </div>

                    <!-- 用户头像 -->
                    <div v-if="msg.type === 'user'" class="avatar user-avatar">
                        <img src="@/assets/user.jpg" alt="User" />
                    </div>
                </div>
            </div>
        </div>

        <!-- 输入区域 -->
        <ChatInput v-model="userInput" :is-sending="isSending" @send="handleSendMessage"
            @voice-recorded="onVoiceRecorded" />

        <!-- 历史对话面板 -->
        <div class="history-panel" :class="{ active: showHistoryPanel }">
            <h2 style="color: #95a7f7">历史对话</h2>
            <div v-for="(group, index) in groupedHistorySessions" :key="index" class="history-group">
                <h3>{{ group.date }}</h3>
                <div v-for="session in group.sessions" :key="session.sessionId" class="history-item"
                    @click="fetchSessionMessages(session.sessionId)">
                    <p>
                        {{ session.title }}
                        <span class="session-date">{{ session.startedAt }}</span>
                    </p>
                </div>
            </div>
            <div v-if="historyLoading" class="history-loading">加载中...</div>
            <div v-else-if="!historyHasMore && historySessions.length > 0" class="history-end">
                我是有底线的
            </div>
            <div ref="historySentinel" class="history-sentinel" style="height: 1px"></div>
        </div>

        <!-- 底部标签栏 -->
        <BottomTab />
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed, watch } from 'vue';
import { Check, ChatLineRound, Plus, User, VideoPlay } from '@element-plus/icons-vue';
import config from "@/config";
import BottomTab from '../components/BottomTab.vue';
import ChatInput from '../components/ChatInput.vue';
import RadarChart from '../components/RadarChart.vue';
import { ElMessageBox, ElIcon, ElMessage } from 'element-plus';
import wsManager from '@/utils/wsManager';
import { useRoute } from 'vue-router';
const route = useRoute();
import { useSessionStore } from '@/stores/session';
import { saveTrainingScore } from '@/api/training';
// 获取 store 实例
const sessionStore = useSessionStore();
const speakingMessageId = ref(null);
const handleSpeak = async (msg) => {
    if (speakingMessageId.value === msg.id) return;
    // ✅ 1. 收集气泡内的所有文本内容
    let fullText = '';

    if (msg.type === 'agent') {
        // Agent 类型：包含多个步骤 + 最终回答
        if (msg.steps && Array.isArray(msg.steps)) {
            msg.steps.forEach(step => {
                if (step.content) {
                    fullText += step.content + '\n';
                }
            });
        }
        if (msg.finalAnswer) {
            fullText += msg.finalAnswer + '\n';
        }
    } else {
        // 普通 AI 消息
        if (msg.content) {
            fullText += msg.content;
        }
    }

    // ✅ 2. 去除多余空白
    fullText = fullText.trim();

    // ✅ 3. 输出到控制台
    console.log('气泡内容：', fullText);

    speakingMessageId.value = msg.id;
    try {
        await api.speak(msg.content); // 假设语音接口
    } catch (err) {
        ElMessage.error("语音播放失败");
    } finally {
        speakingMessageId.value = null;
    }
};
// ======================================
// ✅ 状态变量：UI 控制与用户选择状态
// ======================================
const showHistoryPanel = ref(false);
const username = ref('');
const isSending = ref(false);

// ======================================
// ✅ 数据变量：消息、会话、历史记录等
// ======================================
const messages = ref([]);
const historySessions = ref([]); // 存储历史对话记录

const currentConversationId = ref('');
const currentAgentId = ref('');
const activeSessionId = ref(''); // 当前查看的会话

const sessionStatus = ref('');

// ======================================
// ✅ 分页控制变量：历史会话 & 消息加载
// ======================================
const historyPage = ref(1);
const historyPageSize = 10;
const historyHasMore = ref(true);
const historyLoading = ref(false);
const historySentinel = ref(null);

const messagesPage = ref(1);       // 1 表示“最新一页”
const messagesPageSize = 20;
const messagesHasMore = ref(true); // 是否还有更早消息
const messagesLoading = ref(false);
const doctorAvatar = ref('');

// ======================================
// ✅ 消息流与雷达图处理变量
// ======================================
let currentThinkingId = null;
let messageId = 0;

let isReceivingRadData = false;
let radarChartRendered = false;
let hasRolledBackPreRadText = false;

const concatenatedStreamContent = ref('');

// ======================================
// ✅ DOM 引用
// ======================================
const chatRef = ref(null);

// ======================================
// ✅ 历史会话分组计算（computed）
// ======================================
const groupedHistorySessions = computed(() => {
    const groups = {};
    historySessions.value.forEach((session) => {
        const date = new Date(session.startedAt).toLocaleDateString();
        if (!groups[date]) {
            groups[date] = { date, sessions: [] };
        }
        groups[date].sessions.push(session);
    });
    return Object.values(groups);
});

// ======================================
// ✅ 用户输入相关
// ======================================
const userInput = ref('');

const sendWebSocketMessage = (content) => {
    try {
        const userId = localStorage.getItem('userId');
        const msgType = "input"; // 固定为 input

        const requestData = {
            type: msgType,
            data: {
                [msgType]: content
            },
            // 第一次发送 input 时不携带 session_id
            session_id: currentConversationId.value ? currentConversationId.value : undefined,
            user_id: userId
        };

        wsManager.send(requestData);
    } catch (e) {
        console.error("处理WebSocket消息发送失败", e);
    }
};

// ======================================
// ✅ 函数：消息与UI交互相关
// ======================================
const messagesArriveAtBottom = () => nextTick(scrollToBottom);

const addUserMessage = (message) => {
    // 先 trim，判断是否为空
    const trimmedMessage = message?.trim();

    // 如果为空，不添加
    if (!trimmedMessage) {
        return;
    }

    messages.value.push({
        id: messageId++,
        type: 'user',
        iconComponent: User,
        content: trimmedMessage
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
        isThinking: true
    });
    messagesArriveAtBottom();
    return indicatorId;
};

// 移除思考状态指示器
const removeThinkingIndicator = (indicatorId) => {
    const index = messages.value.findIndex(msg => msg.id === indicatorId);
    if (index !== -1) {
        messages.value.splice(index, 1);
        messagesArriveAtBottom();
    }
};

// ======================================
// ✅ 函数：历史会话与消息加载逻辑
// ======================================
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
        const data = await response.json();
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
        fetchHistorySessions(historyPage.value + 1, true);

    }, { root: rootEl, threshold: 0, rootMargin: '0px 0px 200px 0px ' });
    historyObserver.observe(historySentinel.value);
};

let historyObserver = null;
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

const mapMessagesToUI = (rows) => {
    return rows.map(message => {
        const type = normalizeRoleToType(message.role);
        const content = message.content || '';

        // 判断是否是雷达图消息：尝试提取 JSON 并识别结构
        const jsonStr = extractCompleteJson(content);
        if (jsonStr) {
            try {
                const parsed = JSON.parse(jsonStr);

                // 多种可能结构判断是否为雷达图数据
                let evaluation = null;

                if (parsed.radar?.data?.evaluation && Array.isArray(parsed.radar.data.evaluation)) {
                    evaluation = parsed.radar.data.evaluation;
                } else if (parsed.data?.evaluation && Array.isArray(parsed.data.evaluation)) {
                    evaluation = parsed.data.evaluation;
                } else if (Array.isArray(parsed) && parsed.length > 0) {
                    evaluation = parsed;
                } else if (parsed.evaluation && Array.isArray(parsed.evaluation)) {
                    evaluation = parsed.evaluation;
                }

                if (evaluation) {
                    const dimensionData = evaluation.map(item => ({
                        name: item.item || item.name || '未知维度',
                        score: Number(item.score) || 0,
                        suggestion: item.suggestion || '暂无建议'
                    }));

                    const total = dimensionData.reduce((sum, item) => sum + item.score, 0);
                    const averageScore = Number((total / dimensionData.length).toFixed(1));

                    return {
                        type,
                        chartType: 'radar',
                        chartData: {
                            dimensionData,
                            averageScore
                        },
                        content: "健康雷达图分析结果"
                    };
                }
            } catch (e) {
                console.warn("解析历史消息中的雷达图JSON失败", e);
            }
        }

        // 普通消息
        return {
            type,
            content
        };
    });
};

// ====== 获取会话消息（首次 / 切换）======
// 用于在 watch 中加载历史（返回数据）
async function loadSessionMessages(sessionId) {
  try {
    // 从 localStorage 获取 token 字符串（不是对象）
    const token = JSON.parse(localStorage.getItem('access_token'));
    if (!token) {
      throw new Error('未登录');
    }

    const response = await fetch(
      `${config.apiBaseUrl}${config.messagesApi}?sessionId=${sessionId}&page=1&pageSize=20`,
      {
        headers: {
          'Authorization': `Bearer ${token.value}`, 
        },
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return mapMessagesToUI(data.messages || []);
  } catch (error) {
    console.error('加载消息失败:', error);
    return [];
  }
}
const fetchSessionMessages = async (sessionId) => {
  currentConversationId.value = sessionId;
  activeSessionId.value = String(sessionId);
  messagesPage.value = 1;
  messagesHasMore.value = true;
  messagesLoading.value = true;

  try {
    const token = JSON.parse(localStorage.getItem('access_token'));
    const response = await fetch(
      `${config.apiBaseUrl}${config.messagesApi}?sessionId=${sessionId}&page=1&pageSize=${messagesPageSize}`,
      { headers: { 'Authorization': `Bearer ${token.value}` } }
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    const pageData = mapMessagesToUI(data.messages || []);
    messages.value = pageData;
    messagesHasMore.value = pageData.length === messagesPageSize;
    sessionStatus.value = data.session_status;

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

watch(
  () => sessionStore.activeSessionId,
  async (newId) => {
    if (newId) {
      try {
        const history = await loadSessionMessages(newId);
        messages.value = history;
        currentConversationId.value = newId;
      } catch (err) {
        console.error('加载历史失败', err);
        messages.value = [];
      }
    } else {
      // 没有 sessionId → 新对话，清空消息
      messages.value = [];
      currentConversationId.value = '';
    }
  },
  { immediate: true }
);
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

// ======================================
// ✅ 函数：UI 交互与事件处理
// ======================================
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

// ======================================
// ✅ 函数：滚动与聚焦
// ======================================
const scrollToBottom = () => {
    nextTick(() => {
        if (chatRef.value) {
            chatRef.value.scrollTop = chatRef.value.scrollHeight;
        }
    });
};

// ======================================
// ✅ 函数：消息发送
// ======================================
const handleSendMessage = async () => {
    const message = userInput.value.trim();
    if (!message || isSending.value) return;

    isSending.value = true;
    addUserMessage(message);
    currentThinkingId = addThinkingIndicator();

    const agentId = createAgentMessageContainer();

    currentAgentId.value = agentId;

    try {
        await nextTick(); // 确保 DOM 更新
        sendWebSocketMessage( message);
        userInput.value = "";
    } catch (e) {
        console.error("发送失败", e);
    } finally {
        isSending.value = false;
    }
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
// ======================================
// ✅ 工具函数：JSON 提取
// ======================================
function extractCompleteJson(str) {
    if (!str || typeof str !== 'string') return null;
    str = str.trim();
    if (!str) return null;

    let startIdx = -1;
    for (let i = 0; i < str.length; i++) {
        if (str[i] === '{' || str[i] === '[') {
            startIdx = i;
            break;
        }
    }
    if (startIdx === -1) return null;

    const openChar = str[startIdx];
    const closeChar = openChar === '{' ? '}' : ']';
    let stack = 0;
    let inString = false;
    let escape = false;

    for (let i = startIdx; i < str.length; i++) {
        const char = str[i];

        // 处理转义字符
        if (escape) {
            escape = false;
            continue;
        }
        if (char === '\\') {
            escape = true;
            continue;
        }

        // 字符串边界处理
        if (char === '"') {
            inString = !inString;
            continue;
        }
        if (inString) continue;

        // 括号层级
        if (char === openChar) stack++;
        if (char === closeChar) stack--;

        // 当括号平衡时尝试解析
        if (stack === 0) {
            const jsonStr = str.slice(startIdx, i + 1);
            try {
                JSON.parse(jsonStr); // 验证合法性
                return jsonStr;
            } catch (e) {
                // 继续寻找下一个闭合点（可能是中间有非法结构）
                continue;
            }
        }
    }

    return null; // 未找到完整合法 JSON
}

// ======================================
// ✅ 组件生命周期钩子
// ======================================

const saveAverageScore = async (sessionId, averageScore) => {
  if (!sessionId || !averageScore) {
    console.warn("缺少必要的参数：sessionId 或 averageScore");
    return;
  }

  try {
    // ✅ 正确调用 POST 接口
    const response = await saveTrainingScore({
      session_id: sessionId,
      average_score: averageScore,
    });
    console.log("✅ 平均分保存成功:", response);

  } catch (error) {
    console.error("❌ 保存平均分失败:", error);
  }
};
onMounted(() => {
    const { sessionId } = route.query;
    if (sessionId) {
        fetchSessionMessages(sessionId);
    } else {

    }
    // 获取用户名
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
        username.value = storedUsername;
    }

    fetchHistorySessions(); // 加载历史会话

    // === ✅ 使用全局 wsManager ===
    const token = JSON.parse(localStorage.getItem('access_token'));
    const tokenValue = token.value.startsWith('Bearer ') ? token.value.split(' ')[1] : token.value;
    const currentSessionId = localStorage.getItem('currentSessionId') || '';
    console.log("1111",currentSessionId)
    // 拼接地址：有 ID 则添加参数，无 ID 则不拼接
   const wsUrl = currentSessionId 
    ? `${config.wsBaseUrl}${config.conversationWs}?session_id=${currentSessionId}&token=${tokenValue}`
    : `${config.wsBaseUrl}${config.conversationWs}?token=${tokenValue}`;
    // 建立 WS 连接（传入拼接后的地址）
    wsManager.connect(wsUrl, tokenValue);

    // 添加本页面的消息监听器
    const handleMessage = async (message) => {
        if (message.type === 'message') {
            const data = message.data;

            if (data.session_id) {
            currentConversationId.value = data.session_id;
            localStorage.setItem('currentSessionId', data.session_id); // 👈 持久化存储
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
                            id: messageId++,
                            type: 'agent',
                            steps: steps,
                            finalAnswer: finalAnswer
                        });
                        messagesArriveAtBottom();
                    } catch (e) {
                        console.warn("解析 agent 数据失败", e);
                    }
                    break;
                case "interrupt": break;
                case "stream":
                    const streamContent = data.data?.content;
                    if (!streamContent || typeof streamContent !== 'string') {
                        console.warn("无效的流内容:", streamContent);
                        break;
                    }
                    // ✅ 解析 content 字段，提取真实文本（处理转义）
                    const contentText = streamContent.replace(/\\n/g, '\n').trim();
                    // ✅ 检查是否包含 "rad"（不区分大小写）
                    const isRadStart = contentText.toLowerCase().includes('rad');

                    if (isRadStart) {
                        // 🔁 第一次识别到 rad，执行回滚 + 切换模式
                        if (!isReceivingRadData) {
                            isReceivingRadData = true;
                            concatenatedStreamContent.value = ''; // 重置拼接缓冲区
                            // 🔄 回滚并恢复为“思考中”状态
                            if (currentAgentId.value && !hasRolledBackPreRadText) {
                                const agentMsg = messages.value.find(m => m.id === currentAgentId.value);
                                if (agentMsg) {
                                    agentMsg.finalAnswer = '';
                                }
                                if (currentThinkingId) {
                                    removeThinkingIndicator(currentThinkingId);
                                }
                                // 3. 重新添加一个 thinking indicator
                                currentThinkingId = addThinkingIndicator();
                                hasRolledBackPreRadText = true;
                            }
                        }
                        // 即使是 rad，也要拼接原始 streamContent
                        concatenatedStreamContent.value += streamContent;
                    } else {
                        // 普通流式输出
                        if (isReceivingRadData) {
                            // 已经进入雷达模式，继续拼接
                            concatenatedStreamContent.value += streamContent;
                        } else {
                            // 还未进入雷达模式 → 正常追加为回答
                            if (currentThinkingId) {
                                removeThinkingIndicator(currentThinkingId);
                                currentThinkingId = null;
                            }
                            addFinalAnswer(currentAgentId.value, streamContent);
                            messagesArriveAtBottom();
                        }
                    }

                    break;

                case "completed":
                    if (currentThinkingId) {
                        removeThinkingIndicator(currentThinkingId);
                        currentThinkingId = null;
                    }

                    // 只有在接收雷达数据且尚未渲染的情况下才尝试解析
                    if (isReceivingRadData && !radarChartRendered && concatenatedStreamContent.value.trim()) {
                        try {
                            // ✅ 提取完整 JSON
                            const jsonStr = extractCompleteJson(concatenatedStreamContent.value);
                            if (!jsonStr) {
                                throw new Error('无法从拼接内容中提取出任何合法的 JSON 对象');
                            }

                            // ✅ 解析 JSON
                            const parsedData = JSON.parse(jsonStr);

                            // ✅ 多路径安全提取 evaluation
                            let evaluation = null;

                            // 路径1: { "radar": { "data": { "evaluation": [...] } } }
                            if (parsedData.radar?.data?.evaluation && Array.isArray(parsedData.radar.data.evaluation)) {
                                evaluation = parsedData.radar.data.evaluation;
                            }
                            // 路径2: { "data": { "evaluation": [...] } }
                            else if (parsedData.data?.evaluation && Array.isArray(parsedData.data.evaluation)) {
                                evaluation = parsedData.data.evaluation;
                            }
                            // 路径3: 根节点就是 evaluation 数组（如直接返回 [{...}]）
                            else if (Array.isArray(parsedData)) {
                                evaluation = parsedData;
                            }
                            // 路径4: 根节点包含 evaluation
                            else if (parsedData.evaluation && Array.isArray(parsedData.evaluation)) {
                                evaluation = parsedData.evaluation;
                            }

                            if (!evaluation) {
                                throw new Error('未找到有效的 evaluation 数组（支持多种结构）');
                            }

                            if (evaluation.length === 0) {
                                throw new Error('evaluation 数组为空');
                            }

                            // ✅ 字段映射：item -> name
                            const dimensionData = evaluation.map(item => ({
                                name: item.item || item.name || '未知维度',
                                score: Number(item.score) || 0,
                                suggestion: item.suggestion || '暂无建议'
                            }));

                            // ✅ 计算平均分
                            const total = dimensionData.reduce((sum, item) => sum + item.score, 0);
                            const averageScore = Number((total / dimensionData.length).toFixed(1));

                            // ✅ 添加最终提示语
                            if (currentAgentId.value) {
                                addFinalAnswer(
                                    currentAgentId.value,
                                    "评分已完成，以下是详细分析："
                                );
                            }

                            // ✅ 推送雷达图消息
                            messages.value.push({
                                id: 'ai_radar_' + Date.now(),
                                type: 'ai',
                                chartType: 'radar',
                                chartData: {
                                    dimensionData,
                                    averageScore
                                },
                                content: "健康雷达图分析结果",
                            });

                            messagesArriveAtBottom();
                            radarChartRendered = true;
                            await saveAverageScore(currentConversationId.value, averageScore);

                        } catch (e) {
                            console.error('❌ 雷达图解析失败:', e.message);
                            addFinalAnswer(
                                currentAgentId.value,
                                '📊 解析雷达图数据失败，请检查原始内容。\n\n```\n' +
                                concatenatedStreamContent.value.substring(0, 500) + '\n```'
                            );
                        }
                    } else {
                        console.log("不对")
                    }
                    //  重置状态
                    isReceivingRadData = false;
                    concatenatedStreamContent.value = '';
                    hasRolledBackPreRadText = false;
                    break;

                case "error":
                    console.error("WebSocket 错误", data);
                    if (currentThinkingId) {
                        removeThinkingIndicator(currentThinkingId);
                        currentThinkingId = null;
                    }
                    addFinalAnswer(currentAgentId.value, "抱歉，分析出错：" + (data.message || ""));
                    // 重置状态
                    isReceivingRadData = false;
                    concatenatedStreamContent.value = '';
                    radarChartRendered = false;
                    break;


                default:
                    console.log("未知消息类型", data.type);
            }
        } else if (message.type === 'open') {
            console.log("AI页 WebSocket 已连接");
        } else if (message.type === 'close') {
            console.log("AI页 WebSocket 已关闭");
        } else if (message.type === 'error') {
            console.error("AI页 WebSocket 错误", message.error);
        }
    };

    // 绑定监听器
    wsManager.addListener(handleMessage);
    // 读取完整上下文
    const contextJson = sessionStorage.getItem('doctorChatContext');
    const context = contextJson ? JSON.parse(contextJson) : null;
    doctorAvatar.value = context?.doctor_info?.avatar || 'default_doctor.jpg';

    if (context && context.theme_id && context.doctor_id) {
        // 发送完整上下文
        messages.value.push({
            type: 'ai',
            content: `你好`
        });
    } else {
        messages.value.push({
            type: 'ai',
            content: '缺少必要的上下文信息，请先完成前两步选择。'
        });
    }

    // 存储引用以便 later 移除
    window.wsMessageHandler = handleMessage;

    nextTick(() => {
        const inputField = document.querySelector('.input-field');
        if (inputField) {
            inputField.focus();
        }
        if (chatRef.value) {
            chatRef.value.addEventListener('scroll', onChatScroll, { passive: true });
        }
    });

    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    teardownHistoryObserver();
    if (chatRef.value) {
        chatRef.value.removeEventListener('scroll', onChatScroll);
    }
    document.removeEventListener('click', handleClickOutside);
    if (window.wsMessageHandler) {
        wsManager.removeListener(window.wsMessageHandler);
        delete window.wsMessageHandler;
    }
    wsManager.close();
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
}

.history-panel.active {
    left: 0;
}

.history-group h3 {
    margin-top: 20px;
    font-size: 16px;
    color: #888;
}

.history-item {
    margin: 15px 0;
    padding: 10px;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    background-color: #f9f9f9;
    transition: background-color 0.3s;
}

.history-item:hover {
    background-color: #e7f3ff;
}

.history-item .session-date {
    display: block;
    font-size: 12px;
    color: #888;
    margin-top: 5px;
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
    /* 垂直居中 */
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

.message-wrapper {
    position: relative;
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
}

.standalone-card>* {
    max-width: 480px;
    width: 90%;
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

.videoplay-icon-container {
    position: absolute;
    left: 4px;
    bottom: 4px;
    /* 距离底部 10px */
    color: #409eff;
    cursor: pointer;
    transition: color 0.2s;
}

.videoplay-icon {
    font-size: 20px;
    color: #409eff;
    margin-top: 4px;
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


.message.ai-message :deep(pre code.language-markdown) {
    white-space: break-spaces;
}

.final-msg :deep(pre code.language-markdown) {
    white-space: break-spaces;
}

.code.language-markdown {
    white-space: break-spaces;
}

.header-title {
    font-size: 16px;
    flex: 1;
    text-align: center;
    /* 文字居中 */
}

@media (max-width: 480px) {
    .container {
        height: 100vh;
        max-height: 100vh;
        border-radius: 12px;
    }


    .message {
        max-width: 90%;
        padding: 4px 12px;
        line-height: 1.1;
        margin: 5px;
    }


    .message.ai-message :deep(pre code.language-markdown) {
        white-space: break-spaces;
    }

    .final-msg :deep(pre code.language-markdown) {
        white-space: break-spaces;
    }

    .code.language-markdown {
        white-space: break-spaces;
    }
}
</style>
