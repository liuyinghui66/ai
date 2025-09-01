<template>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <div class="container">
        <div class="header">
            <div class="logo">
                <i class="fas fa-robot"></i>
            </div>
            <h1>AI销售助手</h1>
            <p>智能推荐药品、提供专业话术</p>
        </div>

        <div class="chat-container" id="chatContainer">
            <!-- 静态欢迎消息 -->
            <div class="message ai-message">
                <div class="message-info">
                    <i class="fas fa-robot"></i> AI助手
                </div>
                您好！AI销售助手小凯，请您开始提问。
                <div class="timestamp">现在</div>
            </div>

            <!-- 动态消息通过v-for渲染 -->
            <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.type + '-message']">
                <div class="message-info">
                    <i :class="msg.icon"></i> {{ msg.sender }}
                </div>

                <!-- 普通消息内容 -->
                <div v-if="msg.type !== 'agent' && msg.type !== 'thinking'">
                    {{ msg.content }}
                </div>

                <!-- Agent消息内容 -->
                <div v-if="msg.type === 'agent'">
                    <div v-for="(step, stepIndex) in msg.steps" :key="stepIndex" class="agent-step">
                        <div class="agent-section" v-if="step.type === 'thinking'">
                            <div class="agent-section-title">
                                <i class="fas fa-brain"></i> 思考步骤
                            </div>
                            <div class="reasoning" v-html="step.content"></div>
                        </div>

                        <div class="agent-section" v-if="step.type === 'tool_call'">
                            <div class="agent-section-title">
                                <i class="fas fa-tools"></i> 工具调用
                            </div>
                            <div class="tool-call" v-html="step.content"></div>
                        </div>

                        <div class="agent-section" v-if="step.type === 'tool_response'">
                            <div class="agent-section-title">
                                <i class="fas fa-database"></i> 工具响应
                            </div>
                            <div class="tool-response" v-html="step.content"></div>
                        </div>
                    </div>

                    <!-- 最终回答 -->
                    <div v-if="msg.finalAnswer" class="final-answer">
                        <div class="final-title">
                            <i class="fas fa-check-circle"></i> 回答
                        </div>
                        <div class="final-msg">{{ msg.finalAnswer }}</div>
                    </div>
                </div>

                <!-- 思考状态指示器 -->
                <div v-if="msg.type === 'thinking'" class="thinking-content">
                    <span>处理中</span>
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>

                <div class="timestamp">{{ msg.timestamp }}</div>
            </div>
        </div>

        <div class="input-container">
            <input type="text" class="input-field" v-model="userInput" placeholder="输入您的问题..." autocomplete="off"
                @keypress.enter="handleSendMessage">
            <button class="send-button" @click="handleSendMessage" :disabled="isSending">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    </div>
</template>

<script>
export default {
    name: 'AiSales',
    data() {
        return {
            messages: [],
            userInput: '',
            isSending: false,
            messageIdCounter: 0
        }
    },

    mounted() {
        // 初始聚焦输入框
        this.$nextTick(() => {
            const inputField = document.querySelector('.input-field');
            if (inputField) {
                inputField.focus();
            }
        });
    },

    methods: {
        updated() {
            const container = document.getElementById('chatContainer');
            console.log(container)
            container.scrollTop = container.scrollHeight;
        },

        // 添加用户消息
        addUserMessage(message) {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            this.messages.push({
                id: this.messageIdCounter++,
                type: 'user',
                sender: '您',
                icon: 'fas fa-user',
                content: message,
                timestamp: timestamp
            });
        },

        // 添加AI消息
        addAIMessage(message) {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            this.messages.push({
                id: this.messageIdCounter++,
                type: 'ai',
                sender: 'AI助手',
                icon: 'fas fa-robot',
                content: message,
                timestamp: timestamp
            });
        },

        // 添加Agent消息容器
        createAgentMessageContainer() {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const agentMessage = {
                id: this.messageIdCounter++,
                type: 'agent',
                sender: '小凯',
                icon: '',
                steps: [],
                finalAnswer: '',
                timestamp: timestamp
            };

            this.messages.push(agentMessage);
            return agentMessage.id;
        },

        // 添加Agent步骤
        addAgentStep(agentId, type, content) {
            const agentMessage = this.messages.find(msg => msg.id === agentId);
            if (agentMessage) {
                agentMessage.steps.push({
                    type: type,
                    content: content
                });
            }
        },

        // 添加最终回答
        addFinalAnswer(agentId, message, error = false) {
            if (!message) {
                return
            }
            const agentMessage = this.messages.find(msg => msg.id === agentId);
            if (agentMessage) {
                if (error) {
                    agentMessage.finalAnswer = '请求处理失败，请检查网络: ' + message;
                } else {
                    agentMessage.finalAnswer = agentMessage.finalAnswer + message;
                }
            }
        },

        // 添加思考状态指示器
        addThinkingIndicator() {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            this.messages.push({
                id: this.messageIdCounter++,
                type: 'thinking',
                timestamp: timestamp
            });

            // 返回思考指示器的ID，以便后续移除
            return this.messages[this.messages.length - 1].id;
        },

        // 移除思考状态指示器
        removeThinkingIndicator(indicatorId) {
            const index = this.messages.findIndex(msg => msg.id === indicatorId);
            if (index !== -1) {
                this.messages.splice(index, 1);
            }
        },

        // 处理发送消息
        async handleSendMessage() {
            const message = this.userInput.trim();
            if (!message || this.isSending) return;

            // 添加用户消息
            this.addUserMessage(message);

            // 添加思考状态指示器
            const thinkingId = this.addThinkingIndicator();

            // 清空输入框
            this.userInput = '';

            // 禁用发送按钮
            this.isSending = true;

            // 创建Agent消息容器
            const agentId = this.createAgentMessageContainer();

            try {
                this.updated()
                // POST 请求实现
                const response = await fetch('http://81.70.19.118:8085/chat/stream', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        'input': {
                            'input': message
                        }
                    }),
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // 移除思考状态指示器
                this.removeThinkingIndicator(thinkingId);

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let result = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    result += chunk;

                    // 按行解析数据
                    const lines = result.split('\n');
                    result = lines.pop(); // 保留未处理的最后一行

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            this.updated()
                            const data = line.substring(6);
                            try {
                                const sseEvent = JSON.parse(data);
                                this.addFinalAnswer(agentId, sseEvent.content);
                            } catch (e) {
                                console.error('解析 SSE 事件失败:', e);
                            }
                        }
                    }
                }

                this.isSending = false;

                // 重新聚焦输入框
                this.$nextTick(() => {
                    const inputField = document.querySelector('.input-field');
                    if (inputField) {
                        inputField.focus();
                    }
                });
            } catch (error) {
                console.error('Error:', error);
                // 移除思考状态指示器
                this.removeThinkingIndicator(thinkingId);

                // 添加错误信息
                this.addFinalAnswer(agentId, error.message, true);
                this.isSending = false;

                // 重新聚焦输入框
                this.$nextTick(() => {
                    const inputField = document.querySelector('.input-field');
                    if (inputField) {
                        inputField.focus();
                    }
                });
            }
        }
    }
}
</script>

<style scoped>
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
}

body {
    background: linear-gradient(135deg, #1a2a6c, #2a5298);
    color: #333;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
}

.container {
    width: 100%;
    max-width: 1000px;
    background-color: white;
    border-radius: 16px;
    overflow: hidden;
    /* 隐藏滚动条 */
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-height: 100vh;

}

.header {
    background: linear-gradient(90deg, #4b6cb7, #182848);
    color: white;
    padding: 20px;
    text-align: center;
    position: relative;
}

.header h1 {
    font-size: 1.8rem;
    font-weight: 600;
    margin-bottom: 5px;
}

.header p {
    opacity: 0.9;
    font-size: 0.9rem;
}

.logo {
    position: absolute;
    top: 20px;
    left: 25px;
    font-size: 24px;
    background: rgba(255, 255, 255, 0.2);
    width: 50px;
    height: 50px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.chat-container {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background-color: #f8f9fa;
    display: flex;
    flex-direction: column;
}

.message {
    max-width: 85%;
    padding: 15px;
    margin-bottom: 20px;
    border-radius: 18px;
    position: relative;
    animation: fadeIn 0.3s ease-out;
    line-height: 1.5;
}

.user-message {
    background: linear-gradient(135deg, #4b6cb7, #182848);
    color: white;
    align-self: flex-end;
    border-bottom-right-radius: 4px;
}

.ai-message {
    background-color: white;
    border: 1px solid #e0e0e0;
    align-self: flex-start;
    border-bottom-left-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.agent-message {
    background-color: #f0f4ff;
    border: 1px solid #d0d8f0;
    border-left: 4px solid #4b6cb7;
    align-self: flex-start;
    margin-bottom: 20px;
    border-radius: 12px;
    padding: 15px;
}

.thinking-content {
    background-color: #f0f4ff;
    border-left: 4px solid #4b6cb7;
    color: #4b6cb7;
    padding: 12px 15px;
    border-radius: 12px;
    align-self: flex-start;
    margin-bottom: 20px;
    font-style: italic;
    display: flex;
    align-items: center;
    gap: 10px;
}

.typing-indicator {
    display: inline-flex;
    align-items: center;
}

.typing-dot {
    width: 8px;
    height: 8px;
    background-color: #4b6cb7;
    border-radius: 50%;
    margin: 0 2px;
    animation: typing 1.4s infinite;
}

.typing-dot:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-dot:nth-child(3) {
    animation-delay: 0.4s;
}

.input-container {
    padding: 20px;
    background-color: white;
    border-top: 1px solid #eaeaea;
    display: flex;
    gap: 12px;
}

.input-field {
    flex: 1;
    padding: 15px 20px;
    border: 2px solid #e0e0e0;
    border-radius: 30px;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.3s;
}

.input-field:focus {
    border-color: #4b6cb7;
    box-shadow: 0 0 0 2px rgba(75, 108, 183, 0.2);
}

.send-button {
    background: linear-gradient(135deg, #4b6cb7, #182848);
    color: white;
    border: none;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s, background 0.3s;
}

.send-button:hover {
    transform: scale(1.05);
    background: linear-gradient(135deg, #3a5ca5, #101e3d);
}

.send-button:disabled {
    background: #cccccc;
    cursor: not-allowed;
    transform: none;
}

.message-info {
    font-size: 0.8rem;
    opacity: 0.7;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.timestamp {
    font-size: 0.7rem;
    opacity: 0.6;
    text-align: right;
    margin-top: 5px;
}

.agent-section {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px dashed #d0d8f0;
}

.agent-section-title {
    font-weight: bold;
    color: #4b6cb7;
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
    overflow-x: auto;
}

.tool-response {
    background-color: #f0f8ff;
    border-radius: 8px;
    padding: 12px;
    margin: 8px 0;
    border-left: 3px solid #4b6cb7;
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
    background-color: #4b6cb7;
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
    font-weight: 500;
}

.final-answer-err {
    background-color: #d3a8af;
    border-radius: 8px;
    padding: 12px;
    margin-top: 10px;
    border-left: 3px solid #d70707;
    font-weight: 500;
}

.final-title {
    font-weight: bold;
    color: #4caf50;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.final-title-err {
    font-weight: bold;
    color: #af4c72;
    margin-bottom: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
}

.agent-tag {
    display: inline-block;
    background-color: #4b6cb7;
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

@media (max-width: 768px) {
    .container {
        height: 100vh;
        max-height: 100vh;
        border-radius: 12px;

    }

    .header h1 {
        font-size: 1.4rem;
    }

    .message {
        max-width: 95%;
        padding: 12px;
    }

    .logo {
        display: none;
    }
}
</style>
