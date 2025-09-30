<template>
  <div class="detail-panel" v-show="activeTab === 'detail'">
    <div class="detail-grid">
      <div v-for="(item, idx) in detailItems" :key="idx" class="detail-item">
        <div class="item-header">
          <el-icon size="24" class="item-icon">
            <component :is="item.icon"></component>
          </el-icon>
          <span class="item-label">{{ item.label }}</span>
          <el-icon size="18" class="dropdown-icon" @click.stop="toggleExpand(item)"
            :class="{ 'rotate-icon': item.expanded }">
            <ArrowDown />
          </el-icon>
        </div>

        <!-- 展开内容 -->
        <div v-if="item.expanded" class="expanded-content">
          <!-- 基本信息 -->
          <template v-if="item.label === '基本信息'">
            <div class="divider"></div>
            <div class="content-section">
              <div class="content-title">会议形式</div>
              <div class="content-placeholder">{{ meetingData.JsonString.form }}</div>
            </div>
            <div class="divider"></div>

            <div class="content-section">
              <div class="content-title">会议地点</div>
              <div class="content-placeholder">
                <el-icon class="location-icon">
                  <Location />
                </el-icon>
                {{ meetingData.JsonString.location }}
              </div>
            </div>
            <div class="divider"></div>

            <div class="content-section">
              <div class="content-title">预期参与者数量</div>
              <div class="content-placeholder">
                诺华参与者数量: 10<br>
                外部参与者(不包含讲者): 150
              </div>
            </div>
          </template>

          <!-- 活动合办者 -->
          <template v-else-if="item.label === '活动合办者'">
            <div class="content-section">
              <div class="content-title">&nbsp;</div>
              <div class="content-placeholder">&nbsp;</div>
            </div>
          </template>

          <!-- 产品 -->
          <template v-else-if="item.label === '产品'">
            <div class="divider"></div>
            <div class="content-section">
              <div class="content-title">{{ meetingData.JsonString.product }}</div>
            </div>
          </template>

          <!-- 议程 -->
          <template v-else-if="item.label === '议程'">
            <div v-if="meetingData && meetingData.JsonString && meetingData.JsonString.calendar">
              <!-- 日期切换栏：基于去重后的日期循环 -->
              <div class="agenda-days" style="display: flex; gap: 10px;">
                <el-icon v-if="hasPreviousPage" @click="loadLastPage" style="cursor: pointer;">
                  <ArrowLeft />
                </el-icon>
                <div class="day-column" v-for="(date, index) in displayedDates" :key="index" @click="activeDate = date"
                  :class="{ 'active': activeDate === date }">
                  <div class="day-text" style="font-size: small;">
                    {{ getWeekdayByDate(date) || '未知' }}
                  </div>
                  <div class="day-date" style="font-size: small;">{{ date }}</div>
                </div>

                <!-- 右箭头 -->
                <el-icon v-if="hasMorePages" @click="loadNextPage" style="cursor: pointer;">
                  <ArrowRight />
                </el-icon>

              </div>

              <div class="agenda-list">
                <div class="agenda-item" v-for="(agenda, index) in filteredAgendas" :key="index">
                  <div class="agenda-header">
                    <div class="agenda-type">{{ agenda.activitytype }}</div>
                    <div class="agenda-time">
                      <span>{{ agenda.starttime.split(' ')[1] }}</span>
                      <span class="duration">{{ calculateDuration(agenda.starttime, agenda.enddate) }}</span>
                      <span>{{ agenda.enddate.split(' ')[1] }}</span>
                    </div>
                  </div>
                  <div class="speaker-info">
                    <div class="speaker-name-role">
                      <span class="speaker-name">{{ agenda.presenter }}</span>
                      <span class="speaker-role">演讲者</span>
                    </div>
                    <div class="speech-title">{{ agenda.presentpapers }}</div>
                    <div class="approval-status">1712 - 审核中</div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
  <transition name="slide">
    <!-- 固定在屏幕右侧中间的侧边栏 -->
    <div ref="assistantRef" class="assistant-sidebar"
      :class="{ 'sidebar-visible': isAidBotVisible, 'sidebar-hidden': !isAidBotVisible }" @click="openAidBot">
      <div class="icon-container">
        <el-icon style="opacity: 0.5;">
          <Fold />
        </el-icon>
      </div>
    </div>
  </transition>
  <!--  el-dialog 显示 AidBot 组件 -->
  <el-dialog v-model="isAidBotVisible" :close-on-click-modal="true" :modal-append-to-body="false"
    custom-class="aidbot-dialog" @close="closeAidBot" style="display: contents;">
    <div class="container" :class="{ 'expanded': isExpanded }" @click.stop>
      <div class="header">
        <h1 style="font-size: 14px;">会议助手</h1>
        <el-icon :size="34" class="entry-icon" @click="handleMenuClick">
          <Plus />
        </el-icon>
      </div>
      <!-- 固定在左侧中间的侧边栏 -->
      <div class="sidebar-toggle" @click="closeAidBot">
        <div class="icon-container">
          <el-icon style="opacity: 0.5;">
            <Fold />
          </el-icon>
        </div>
      </div>
      <div class="chat-container" id="chatContainer" ref="chatRef">
        <div v-for="(msg, index) in messages" :key="index" :class="[
          'message-item',
          msg.type === 'user' ? 'user-message-item' : 'ai-message-item'
        ]">
          <!-- AI 头像（历史 & 实时，包含 ai/agent/thinking） -->
          <div v-if="msg.type === 'agent' || msg.type === 'thinking' || msg.type === 'ai'" class="avatar ai-avatar">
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
                <div v-html="renderMarkdown(msg.content)"></div>
              </div>

              <div class="agent-container">
                <div v-if="msg.type === 'agent'">
                  <div v-for="(step, stepIndex) in msg.steps" :key="stepIndex" class="agent-step">
                    <!-- 处理步骤内容 -->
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
                    <div class="final-msg" v-html="renderMarkdown(msg.finalAnswer)"
                      @click.stop="handleClickInMessage(msg)">
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 用户头像 -->
          <div v-if="msg.type === 'user'" class="avatar user-avatar">
            <img src="@/assets/user.jpg" alt="User">
          </div>
        </div>
      </div>

      <div class="input-container">
        <input type="text" class="input-field" v-model="userInput" placeholder="输入您的问题..." autocomplete="off"
          @keypress.enter="handleSendMessage" @focus="handleInputFocus">
        <el-button class="send-button" @click="handleSendMessage" icon="Top">
        </el-button>
      </div>

    </div>
  </el-dialog>

  <!-- 添加覆盖层 -->
  <div v-if="isAidBotVisible" class="overlay" @click="closeAidBot"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue';
import {
  Calendar,
  Check,
  Location,
  VideoPlay,
  DocumentCopy,
  Link,
  ArrowDown,
  User,
  Fold,
  Plus,
  ArrowRight,
  ArrowLeft
} from '@element-plus/icons-vue';
import { marked } from 'marked';
import { markRaw } from 'vue';
import config from "@/config";
import { ElMessageBox } from 'element-plus';

const props = defineProps({
  activeTab: {
    type: String,
    required: true
  }
});
const emits = defineEmits(['itemClick']);
// 响应式数据：存储从 WebSocket 获取的会议数据
const meetingData = ref({
  JsonString: {
    meetingtype: '',
    meetingtitle: '',
    meetingstartdate: '',
    meetingenddate: '',
    form: '',
    location: '',
    product: '',
    calendar: []
  },
  ResponseQuery: ''
});
const handleMenuClick = () => {
  ElMessageBox.confirm('是否清除当前所有聊天内容及会议安排？', '提示', {
    confirmButtonText: '是',
    cancelButtonText: '否',
    type: 'warning'
  })
    .then(() => {
      // 清空聊天内容
      messages.value = [];
      userInput.value = ''; // 清空输入框

      // 清空会议详情的 JSON 信息
      meetingData.value = {
        JsonString: {
          meetingtype: '',
          meetingtitle: '',
          meetingstartdate: '',
          meetingenddate: '',
          form: '',
          location: '',
          product: '',
          calendar: []
        },
        ResponseQuery: ''
      };

      console.log("聊天内容和会议详情已清空");
    })
    .catch(() => {
      console.log("取消清空操作");
    });
};
const currentPage = ref(0); // 当前页码
const pageSize = 5; // 每页显示的日期数量

// 计算属性：获取当前页要显示的日期
const displayedDates = computed(() => {
  const start = currentPage.value * pageSize;
  return uniqueDates.value.slice(start, start + pageSize);
});

// 计算属性：判断是否还有下一页
const hasMorePages = computed(() => {
  return (currentPage.value + 1) * pageSize < uniqueDates.value.length;
});
const hasPreviousPage = computed(() => {
  return currentPage.value > 0; // 如果当前页码大于0，则有上一页
});
// 方法：加载下一页
const loadNextPage = () => {
  if (hasMorePages.value) {
    currentPage.value++;
  }
};
const loadLastPage = () => {
  if (currentPage.value > 0) { // 确保当前页码大于零
    currentPage.value--;
  }
};

// 计算属性：提取所有唯一日期（去重）
const uniqueDates = computed(() => {
  if (!meetingData.value || !meetingData.value.JsonString || !meetingData.value.JsonString.calendar) return [];
  const dateSet = new Set(
    meetingData.value.JsonString.calendar.map(agenda =>
      agenda.starttime.split(' ')[0]
    )
  );
  return Array.from(dateSet);
});
const activeDate = ref(uniqueDates.value[0]);

// 计算属性：筛选出当前选中日期的活动
const filteredAgendas = computed(() => {
  if (!activeDate.value || !meetingData.value || !meetingData.value.JsonString || !meetingData.value.JsonString.calendar) return [];

  // 筛选出当前选中日期的活动
  const agendas = meetingData.value.JsonString.calendar.filter(agenda => {
    const agendaDate = agenda.starttime.split(' ')[0];
    return agendaDate === activeDate.value;
  });

  // 按照开始时间排序
  return agendas.sort((a, b) => new Date(a.starttime) - new Date(b.starttime));
});

// 计算星期几的数组（保持不变）
const startDay = computed(() => {
  if (!meetingData.value || !meetingData.value.JsonString || !meetingData.value.JsonString.calendar) return [];
  return meetingData.value.JsonString.calendar.map(agenda => {
    const datePart = agenda.starttime.split(' ')[0];
    const formattedDate = datePart.replace(/\//g, '-').replace(/(\d{1,2})-(\d{1,2})/, (_, p1, p2) =>
      `${p1.padStart(2, '0')}-${p2.padStart(2, '0')}`
    );
    const date = new Date(formattedDate);
    return date.toLocaleString('zh-CN', { weekday: 'long' });
  });
});

// 新增：安全获取日期对应的星期几
const getWeekdayByDate = (date) => {
  if (!meetingData.value || !meetingData.value.JsonString || !meetingData.value.JsonString.calendar) return null;
  const index = meetingData.value.JsonString.calendar.findIndex(agenda =>
    agenda.starttime.split(' ')[0] === date
  );
  // 找不到日期时，返回 null（模板中会显示“未知”）
  return index !== -1 ? startDay.value[index] : null;
};

// 计算时间差的函数
const calculateDuration = (startTime, endTime) => {
  const start = new Date(startTime); // 将字符串转换为 Date 对象
  const end = new Date(endTime); // 将字符串转换为 Date 对象

  const duration = (end - start) / (1000 * 60); // 计算时间差（分钟）

  const hours = Math.floor(duration / 60); // 计算小时
  const minutes = duration % 60; // 计算剩余分钟

  return `${hours}h ${minutes}m`; // 返回格式化的时间差
};
// 每个项都添加 expanded 属性，初始为 false（默认收起）
const detailItems = ref([
  { label: '基本信息', icon: markRaw(Calendar), expanded: false },
  { label: '活动合办者', icon: markRaw(Check), expanded: false },
  { label: '产品', icon: markRaw(Location), expanded: false },
  { label: '议程', icon: markRaw(VideoPlay), expanded: false },
  { label: '讲者', icon: markRaw(DocumentCopy), expanded: false },
  { label: 'IO/CC/WBS', icon: markRaw(Link), expanded: false },
  { label: '活动费用', icon: markRaw(Calendar), expanded: false },
  { label: '附件', icon: markRaw(Check), expanded: false }
]);

// 切换展开状态
const toggleExpand = (item) => {
  item.expanded = !item.expanded;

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

const assistantRef = ref(null);
const isAidBotVisible = ref(false);
const isExpanded = ref(false); // 新增状态控制放大

const openAidBot = () => {
  isAidBotVisible.value = true;
  isExpanded.value = true; // 点击后放大
  document.body.style.overflow = 'hidden'; // 禁用页面滚动
};

const closeAidBot = () => {
  isAidBotVisible.value = false;
  isExpanded.value = false; // 关闭时恢复
  document.body.style.overflow = '';
};

onMounted(() => {
  assistantRef.value.style.right = '0';
});

const currentConversationId = ref('');
let currentAgentId = ref('');
const chatRef = ref(null);

const scrollToBottom = () => {
  nextTick(() => {
    if (chatRef.value) {
      chatRef.value.scrollTop = chatRef.value.scrollHeight;
    }
  });
};

// 响应式数据
const messages = ref([]);
const userInput = ref('');
const isSending = ref(false);
let messageId = 0;
let currentWebSocket = null; // 保存当前WebSocket连接
let heartbeatInterval = null; // 用于存储心跳定时器


// 组件挂载
onMounted(() => {
  nextTick(() => {
    const inputField = document.querySelector('.input-field');
    if (inputField) {
      inputField.focus();
    }
  });
});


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
const token = JSON.parse(localStorage.getItem('access_token'));
const tokenValue = token.value.startsWith('Bearer ') ? token.value.split(' ')[1] : token.value;
const ws = new WebSocket(`${config.wsBaseUrl}${config.meetingArrgWs}?token=${tokenValue}`);
currentWebSocket = ws;

ws.onopen = () => {
  console.log("WebSocket连接已建立");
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
        [msgType = "message"]: content
      },
      session_id: (msgType === "message" && isFirstInputMessage) ? undefined : currentConversationId.value
    };

    if (msgType === "message" && isFirstInputMessage) {
      isFirstInputMessage = false;
    }

    ws.send(JSON.stringify(requestData));
  } catch (e) {
    console.error("处理WebSocket消息发送失败", e);
  }
};
let currentThinkingId =null;
const handleSendMessage = () => {
  isSending.value = true;
  const message = userInput.value.trim();
  if (!message || !isSending.value) return;
  addUserMessage(message);
  currentThinkingId = addThinkingIndicator();
  // currentAgentId = createAgentMessageContainer(); 
  try {
    let msgType;
    msgType = "input";
    sendWebSocketMessage(msgType, message);
    userInput.value = "";

  } catch (e) {
    console.error("处理WebSocket消息失败", e);
  }
};

ws.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);
    meetingData.value.JsonString = data.JsonString;
    meetingData.value.ResponseQuery = data.ResponseQuery;
     if (currentThinkingId) {
        removeThinkingIndicator(currentThinkingId);
        currentThinkingId = null;
    }
    const currentAgentId = createAgentMessageContainer(); // 创建新的Agent消息容器
    addFinalAnswer(currentAgentId, meetingData.value.ResponseQuery); // 将 ResponseQuery 添加为回复
  } catch (e) {
    console.error('WebSocket 消息解析失败', e);
  }
};
const handleClickInMessage = (msg) => {
  if (msg.finalAnswer?.includes("这里")) {
    closeAidBot(); // 点击后关闭 AidBot 对话框
  }
};
ws.onclose = (event) => {
  console.log("WebSocket连接已关闭", event);
};

ws.onerror = (error) => {
  console.error("WebSocket错误", error);
   if (currentThinkingId) {
        removeThinkingIndicator(currentThinkingId);
        currentThinkingId = null;
    }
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
  if (chatRef.value) {
    chatRef.value.removeEventListener('scroll', onChatScroll);
  }
});

const renderMarkdown = (content) => {
  return marked(content);
};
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
  justify-content: flex-end;
  /* 将内容对齐到最右侧 */
  align-items: center;
  padding: 20px;
}

.container {
  position: relative;
  width: 100%;
  /* 或者设置为特定宽度 */
  height: 100%;
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  /* 确保容器相对定位 */
  transition: transform 0.3s ease;
}

.container.expanded {
  position: absolute;
  /* 使用绝对定位 */
  top: 0;
  /* 从顶部开始 */
  left: 15%;
  width: 85%;
  height: 100%;
  /* 设置高度为100% */
  background-color: white;
  /* 背景颜色 */
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.3);
  /* 添加阴影效果 */
  transition: right 0.3s ease;
  /* 平滑过渡 */
  z-index: 999;
  /* 确保在其他元素之上 */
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
    0%, 60%, 100% {
        transform: translateY(0);
    }
    30% {
        transform: translateY(-3px);
    }
}
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: 70px;
  background-color: #6d79a0;
  color: white;
  padding: 40px;
  text-align: center;
}

.header h1 {
  margin-bottom: 1px;
}

.chat-container {
  max-height: calc(100% - 70px);
  flex: 1;
  padding-left: 10px;
  padding-right: 10px;
  padding-bottom: 70px;
  box-sizing: border-box;
  background-color: white;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  max-height: 4000px;
  /* 设置最大高度 */
  overflow-y: auto;
}

/* 消息项布局 */
.message-item {
  display: flex;
  align-items: flex-start;
  width: 100%;
  margin: 5px 0;
  font-size: 12px;
}

/* AI消息布局 */
.ai-message-item {
  justify-content: flex-start;
}

/* 用户消息布局 */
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
  max-width: 75%;
  /* 限制最大宽度 */
  border-radius: 6px;
  position: relative;
  animation: fadeIn 0.3s ease-out;
  line-height: 1.2;
  word-wrap: break-word;
  /* 允许长单词换行 */
  overflow-wrap: break-word;
  overflow-y: auto;
  /* 允许垂直滚动 */
  /* 允许长单词换行 */
  padding: 0 10px;
}

.user-message {
  background-color: #6d79a0;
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

.agent-step {
  margin-bottom: 15px;
  animation: fadeIn 0.5s ease-out;
}

.agent-tag {
  display: inline-block;
  background-color: #6d79a0;
  color: white;
  font-size: 0.6rem;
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
  bottom: 0;
  left: 0;
  right: 0;
  height: 55px;
  padding: 6px;
  background-color: white;
  border-top: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
}

.input-field {
  flex: 1;
  padding: 5px 10px;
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
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, background 0.3s;
}

.detail-panel {
  position: relative;
  overflow: hidden;
  min-height: 100px;
  width: 95%;
  margin: 0 auto;
  margin-top: 15px;
  border-radius: 8px;
  background: transparent;
}

.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  margin-bottom: 70px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 10px;
  cursor: pointer;
  transition: all 0.3s;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.detail-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.item-header {
  display: flex;
  align-items: center;
  width: 100%;
}

.item-icon {
  margin-right: 10px;
  color: #999;
}

.item-label {
  color: #282828;
  font-weight: 400;
  font-size: 14px;
}

.dropdown-icon {
  margin-left: auto;
  cursor: pointer;
  transition: transform 0.3s;
}

.rotate-icon {
  transform: rotate(180deg);
}

.expanded-content {
  width: 100%;
  padding: 10px 0 0;
  margin-top: 10px;
  animation: slideDown 0.3s ease;
  font-size: 12px;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.content-section {
  width: 100%;
  max-width: 400px;
}

.content-title {
  margin-top: 10px;
  color: #282828;
}

.content-placeholder {
  margin: 5px 0;
  color: #666;
  padding: 5px 0;
  line-height: 1.5;
}

.location-icon {
  margin-right: 5px;
  color: #409eff;
}

.divider {
  height: 1px;
  background-color: #e0e0e0;
  width: 100%;
  margin: 10px 0;
}

/* 议程日期：WED 在 09/10 正上方 */
.agenda-days {
  display: flex;
  gap: 20px;
  margin: 10px 0;
}

.day-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.day-text {
  font-size: 12px;
  color: #666;
}

.day-date {
  font-size: 14px;
  color: #282828;
  margin-top: 2px;
}

.day-column.active .day-text,
.day-column.active .day-date {
  color: #409eff;
}

.day-column.active {
  border-bottom: 2px solid #409eff;
  padding-bottom: 4px;
}

/* 议程头部：演讲 + 时间同行，时间在右 */
.agenda-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 10px;
}

.agenda-type {
  font-weight: bold;
  color: #282828;
  margin-left: 20px;
}

.agenda-time {
  display: flex;
  align-items: center;
  font-size: 14px;
  white-space: nowrap;
}

.agenda-time span {
  margin-right: 8px;
  color: #666;
}

.duration {
  background-color: rgba(168, 168, 181, 0.3);
  color: #424242;
  padding: 2px 10px;
  border-radius: 30px;
  font-size: 10px;
}

/* 讲者信息区域 */
.speaker-info {
  background-color: #f5f7fa;
  padding: 6px;
  border-radius: 4px;
  width: 90%;
  margin-left: 20px;
  margin-right: 10px;
}

/* 姓名和角色在同一行 */
.speaker-name-role {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.speaker-name {
  margin-right: 10px;
  color: #282828;
}

.speaker-role {
  color: #424242;
  font-size: 12px;
  background-color: rgba(168, 168, 181, 0.3);
  padding: 1px 6px;
  border-radius: 30px;
}

.speech-title {
  font-size: 13px;
  color: #666;
  margin-bottom: 5px;
}

.approval-status {
  font-size: 12px;
  color: #999;
}

.agenda-item {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 10px;
  margin-top: 10px;
}

.assistant-icon {
  position: fixed;
  cursor: grab;
  z-index: 999;
  transition: all 0.3s ease;
  -webkit-tap-highlight-color: transparent;
}

.assistant-icon:active {
  cursor: grabbing;
}

.icon-container {
  display: flex;
  /* 使用 flexbox 布局 */
  align-items: center;
  /* 垂直居中对齐 */
  justify-content: center;
  /* 水平居中对齐 */
  margin-top: 20px;
}

.aidbot-dialog {
  position: fixed !important;
  top: 50%;
  /* 垂直居中 */
  left: 50%;
  /* 水平居中 */
  transform: translate(-50%, -50%);
  /* 精确居中 */
  z-index: 1000;
  /* 确保对话框在页面上层，可根据需要调整 */
}

.assistant-sidebar {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: 0;
  height: 60px;
  /* 梯形的高度 */
  background-color: transparent;
  padding: 1px;
  transition: right 0.3s ease;
  z-index: 999;
}

.assistant-sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #e0e0e0;
  clip-path: polygon(0% 20%, 100% 0%, 100% 100%, 0% 80%);
}

.sidebar-toggle {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  left: 0;
  height: 60px;
  /* 梯形的高度 */
  background-color: transparent;
  padding: 1px;
  transition: right 0.3s ease;
  z-index: 999;
}

.sidebar-toggle::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #e0e0e0;
  clip-path: polygon(0% 0%, 100% 20%, 100% 80%, 0% 100%);
}

.sidebar-visible {
  right: 0;
}

.sidebar-hidden {
  right: -100%;
}

.slide-enter-active,
.slide-leave-active {
  transition: right 0.3s ease;
}

.slide-enter,
.slide-leave-to {
  right: -300px;
}

.sidebar-left {
  left: 0;
}

.sidebar-right {
  right: 0;
}

.sidebar-content {
  white-space: nowrap;
}


.entry-icon {
  position: absolute;
  top: 50%;
  right: 5px;
  transform: translateY(-2%);
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 5px;
}

.entry-icon:hover {
  color: #ffd700;
  transform: translateY(-5%) scale(1.15);
}

/* 覆盖层样式 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 998;
}
</style>