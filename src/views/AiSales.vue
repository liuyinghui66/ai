<!-- MedicineAISales.vue -->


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
            <div class="message ai-message">
                <div class="message-info">
                    <i class="fas fa-robot"></i> AI助手
                </div>
                您好！AI销售助手小凯，请您开始提问。
                <div class="timestamp">现在</div>
            </div>
        </div>

        <div class="input-container">
            <input type="text" class="input-field" id="userInput" placeholder="输入您的问题..." autocomplete="off">
            <button class="send-button" id="sendButton">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    </div>
</template>

<script>
document.addEventListener('DOMContentLoaded', () => {
    const chatContainer = document.getElementById('chatContainer');
    const userInput = document.getElementById('userInput');
    const sendButton = document.getElementById('sendButton');

    // 添加用户消息
    function addUserMessage(message) {
        // 1. 创建外层容器（wrapper）
        const wrapperDiv = document.createElement('div');
        wrapperDiv.className = 'message-wrapper';

        // 2. 创建消息内容 div
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.innerHTML = `
    <div class="message-info">
      <i class="fas fa-user"></i> 您
    </div>
    ${message}
    <div class="timestamp">${timestamp}</div>
  `;

        wrapperDiv.appendChild(messageDiv);

        chatContainer.appendChild(wrapperDiv);

        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function addAIMessage(message) {
        let finalDiv = document.getElementById('aiFinal');

        if (finalDiv) {
            finalDiv.querySelector('.final-msg').innerHTML += message;
            return;
        }

        // 创建实际的消息内容 div
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai-message';
        messageDiv.id = 'aiFinal';

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.innerHTML = `
        <div class="message-info">
            <i class="fas fa-robot"></i> AI助手
        </div>
        <div class="final-msg">${message}</div>
        <div class="timestamp">${timestamp}</div>
    `;

        // 嵌套：消息放入 wrapper
        wrapperDiv.appendChild(messageDiv);

        // 将 wrapper 添加到聊天容器
        chatContainer.appendChild(wrapperDiv);

        chatContainer.scrollTop = chatContainer.scrollHeight;
        return messageDiv;
    }
    function addAgentMessage(steps) {

        // 创建消息内容 div
        const messageDiv = document.createElement('div');
        messageDiv.className = 'agent-message';

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let stepsHTML = '';
        steps.forEach((step, index) => {
            if (step.type === 'thinking') {
                stepsHTML += `
                <div class="agent-step">
                    <div class="agent-section">
                        <div class="agent-section-title">
                            <i class="fas fa-brain"></i> 思考步骤
                        </div>
                        <div class="reasoning">${step.content}</div>
                    </div>
                </div>
            `;
            } else if (step.type === 'tool_call') {
                stepsHTML += `
                <div class="agent-step">
                    <div class="agent-section">
                        <div class="agent-section-title">
                            <i class="fas fa-tools"></i> 工具调用
                        </div>
                        <div class="tool-call">${step.content}</div>
                    </div>
                </div>
            `;
            } else if (step.type === 'tool_response') {
                stepsHTML += `
                <div class="agent-step">
                    <div class="agent-section">
                        <div class="agent-section-title">
                            <i class="fas fa-database"></i> 工具响应
                        </div>
                        <div class="tool-response">${step.content}</div>
                    </div>
                </div>
            `;
            }
        });

        messageDiv.innerHTML = `
        <div class="message-info">
            <span class="agent-tag">AGENT</span> AI助手
        </div>
        ${stepsHTML}
        <div class="timestamp">${timestamp}</div>
    `;

        // 嵌套
        wrapperDiv.appendChild(messageDiv);
        chatContainer.appendChild(wrapperDiv);

        chatContainer.scrollTop = chatContainer.scrollHeight;
        return messageDiv;
    }
    // 添加最终回答
    function addFinalAnswer(container, message, id, error) {
        if (!message) {
            return
        }
        let finalDiv = document.getElementById('final' + id)

        if (finalDiv) {
            finalDiv.querySelector('.final-msg').innerHTML += message
            chatContainer.scrollTop = chatContainer.scrollHeight;
            return; // 如果已存在则直接返回
        }
        const finalAnswerDiv = document.createElement('div');
        finalAnswerDiv.className = error ? 'final-answer-err' : 'final-answer';
        finalAnswerDiv.id = 'final' + id

        finalAnswerDiv.innerHTML = `
                    <div class="${error ? 'final-title-err' : 'final-title'}">
                        <i class="fas fa-check-circle"></i>
                        ${error ? '处理失败' : '回答'}
                    </div>
                    <div class="final-msg">${message}</div>
                `;

        container.insertBefore(finalAnswerDiv, container.querySelector('.timestamp'));
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return finalAnswerDiv;
    }

    // 创建Agent消息容器
    function createAgentMessageContainer() {
        console.log('创建Agent消息容器')
        const messageDiv = document.createElement('div');
        messageDiv.className = 'agent-message';

        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.innerHTML = `
    <div class="message-info">
      <span class="agent-tag">AGENT</span> 小凯
    </div>
    <div class="timestamp">${timestamp}</div>
  `;

        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return messageDiv;
    }

    // 添加Agent步骤
    function addAgentStep(container, type, content, id) {

        const stepDiv = document.createElement('div');
        stepDiv.className = 'agent-step';
        stepDiv.id = type + id
        let sectionHTML = '';

        if (type === 'thinking') {
            let elementById = document.getElementById(type + id)
            console.log(type + id, 'type + id')
            if (elementById) {
                elementById.querySelector('.reasoning').innerHTML += content
                chatContainer.scrollTop = chatContainer.scrollHeight;
                return; // 如果已存在则直接返回
            }
            console.log(content, 'addAgentStep-thinking')
            sectionHTML = `
      <div class="agent-section">
        <div class="agent-section-title">
          <i class="fas fa-brain"></i> 思考步骤
        </div>
        <div class="reasoning">${content}</div>
      </div>
    `;
        } else if (type === 'tool_call') {
            sectionHTML = `
      <div class="agent-section">
        <div class="agent-section-title">
          <i class="fas fa-tools"></i> 工具调用
        </div>
        <div class="tool-call">${content}</div>
      </div>
    `;
        } else if (type === 'tool_response') {
            sectionHTML = `
      <div class="agent-section">
        <div class="agent-section-title">
          <i class="fas fa-database"></i> 工具响应
        </div>
        <div class="tool-response">${content}</div>
      </div>
    `;
        }

        stepDiv.innerHTML = sectionHTML;
        container.insertBefore(stepDiv, container.querySelector('.timestamp'));
        chatContainer.scrollTop = chatContainer.scrollHeight;

    }

    // 添加思考状态
    function addThinkingIndicator() {
        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = 'thinking';
        thinkingDiv.id = 'thinkingIndicator';

        thinkingDiv.innerHTML = `
                    <span>处理中</span>
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                `;

        chatContainer.appendChild(thinkingDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return thinkingDiv;
    }

    // 模拟Agent思考过程
    function simulateAgentThinking(question) {
        // 在实际应用中，这里应替换为真实的API调用
        // 以下是模拟实现

        let steps = [];
        let finalAnswer = "";

        if (question.includes("天气")) {
            const location = question.includes("上海") ? "上海" :
                question.includes("广州") ? "广州" : "北京";

            steps.push({
                type: 'thinking',
                content: `用户询问${location}的天气情况，我需要调用天气API获取最新数据。`
            });

            steps.push({
                type: 'tool_call',
                content: `get_weather_data(location="${location}", date="today")`
            });

            steps.push({
                type: 'tool_response',
                content: `{<br>
                            &nbsp;&nbsp;"location": "${location}",<br>
                            &nbsp;&nbsp;"date": "2023-10-15",<br>
                            &nbsp;&nbsp;"condition": "${location === '北京' ? '晴朗' : location === '上海' ? '多云' : '小雨'}",<br>
                            &nbsp;&nbsp;"temperature": "${location === '北京' ? '18-25°C' : location === '上海' ? '20-27°C' : '22-28°C'}",<br>
                            &nbsp;&nbsp;"humidity": "${location === '北京' ? '45%' : location === '上海' ? '65%' : '75%'}"<br>
                        }`
            });

            steps.push({
                type: 'thinking',
                content: `根据天气数据，${location}今天天气${location === '北京' ? '晴朗' : location === '上海' ? '多云' : '有小雨'}，温度适宜。`
            });

            finalAnswer = `${location}今天天气${location === '北京' ? '晴朗' : location === '上海' ? '多云' : '有小雨'}，气温${location === '北京' ? '18-25°C' : location === '上海' ? '20-27°C' : '22-28°C'}，湿度${location === '北京' ? '45%' : location === '上海' ? '65%' : '75%'}。`;

        } else if (question.includes("计算") || question.includes("数学")) {
            const numbers = question.match(/\d+/g) || [15, 25];
            const a = parseInt(numbers[0]);
            const b = parseInt(numbers[1] || 10);

            steps.push({
                type: 'thinking',
                content: `用户需要数学计算，我将调用计算器工具处理 ${a} 和 ${b} 的运算。`
            });

            steps.push({
                type: 'tool_call',
                content: `math_calculator(operation="add", numbers=[${a}, ${b}])`
            });

            steps.push({
                type: 'tool_response',
                content: `{<br>
                            &nbsp;&nbsp;"operation": "add",<br>
                            &nbsp;&nbsp;"numbers": [${a}, ${b}],<br>
                            &nbsp;&nbsp;"result": ${a + b}<br>
                        }`
            });

            steps.push({
                type: 'thinking',
                content: `计算结果为 ${a + b}，将提供给用户。`
            });

            finalAnswer = `计算结果：${a} + ${b} = ${a + b}`;

        } else if (question.includes("翻译")) {
            const text = question.replace("翻译", "").trim() || "你好，世界";

            steps.push({
                type: 'thinking',
                content: `用户需要翻译服务，我将调用翻译工具处理文本。`
            });

            steps.push({
                type: 'tool_call',
                content: `translate_text(text="${text}", target_language="en")`
            });

            steps.push({
                type: 'tool_response',
                content: `{<br>
                            &nbsp;&nbsp;"original": "${text}",<br>
                            &nbsp;&nbsp;"translation": "Hello, world",<br>
                            &nbsp;&nbsp;"language": "en"<br>
                        }`
            });

            steps.push({
                type: 'thinking',
                content: `翻译完成，准备将结果返回给用户。`
            });

            finalAnswer = `翻译结果：Hello, world`;

        } else {
            steps.push({
                type: 'thinking',
                content: `分析用户问题："${question}"，这属于通用知识问题，我将调用知识库检索相关信息。`
            });

            steps.push({
                type: 'tool_call',
                content: `knowledge_base_search(query="${question}", max_results=3)`
            });

            steps.push({
                type: 'tool_response',
                content: `{<br>
                            &nbsp;&nbsp;"results": [<br>
                            &nbsp;&nbsp;&nbsp;&nbsp;{title: "人工智能", content: "人工智能是模拟人类智能的计算机系统..."},<br>
                            &nbsp;&nbsp;&nbsp;&nbsp;{title: "机器学习", content: "机器学习是AI的子领域，使系统能够从经验中学习..."},<br>
                            &nbsp;&nbsp;&nbsp;&nbsp;{title: "自然语言处理", content: "自然语言处理是AI处理人类语言的领域..."}<br>
                            &nbsp;&nbsp;]<br>
                        }`
            });

            steps.push({
                type: 'thinking',
                content: `从知识库中检索到相关信息，准备组织成回答。`
            });

            finalAnswer = `关于"${question}"，人工智能是模拟人类智能的计算机系统，能够执行通常需要人类智能的任务。`;
        }

        return { steps, finalAnswer };
    }


    // 处理发送消息
    async function handleSendMessage() {
        const message = userInput.value.trim();
        if (!message) return;

        // 添加用户消息
        addUserMessage(message);
        addThinkingIndicator()

        // 清空输入框
        userInput.value = '';

        // 禁用发送按钮
        sendButton.disabled = true;

        const agentMessage = createAgentMessageContainer();
        try {
            // POST 请求实现

            const response = await fetch('http://localhost:8888/chat/stream', {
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
                        const data = line.substring(6);
                        try {
                            const sseEvent = JSON.parse(data);
                            console.log(sseEvent, 'sse')
                            // handleSSEEvent(sseEvent, agentMessage);
                            addFinalAnswer(agentMessage, sseEvent.content, sseEvent.id);

                        } catch (e) {
                            console.error('解析 SSE 事件失败:', e);
                        }
                    }
                }
            }
            let doc = document.getElementById('thinkingIndicator');
            doc.remove()
            sendButton.disabled = false;
            userInput.focus();
        } catch (error) {
            console.error('Error:', error);
            addFinalAnswer(agentMessage, '请求处理失败，请检查网络: ' + error.message, Date.now().toString(36) + Math.random().toString(36).substr(2), true);
            sendButton.disabled = false;
            userInput.focus();
            let doc = document.getElementById('thinkingIndicator');
            doc.remove()
        }
    }

    // 事件监听
    sendButton.addEventListener('click', handleSendMessage);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });

    // 初始聚焦输入框
    userInput.focus();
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
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 90vh;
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

:deep(.logo) {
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

:deep(.chat-container) {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background-color: #f8f9fa;
    display: flex;
    flex-direction: column;
}

:deep(.message) {
    max-width: 85%;
    padding: 15px;
    margin-bottom: 20px;
    border-radius: 18px;
    position: relative;
    animation: fadeIn 0.3s ease-out;
    line-height: 1.5;
}

:deep(.user-message) {
    background: linear-gradient(135deg, #4b6cb7, #182848);
    color: white;
    align-self: flex-end;
    border-bottom-right-radius: 4px;
}

:deep(.message-wrapper) {
    margin-left: auto;
}


:deep(.ai-message) {
    background-color: white;
    border: 1px solid #e0e0e0;
    align-self: flex-start;
    border-bottom-left-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

:deep(.agent-message) {
    background-color: #f0f4ff;
    border: 1px solid #d0d8f0;
    border-left: 4px solid #4b6cb7;
    align-self: flex-start;
    margin-bottom: 20px;
    border-radius: 12px;
    padding: 15px;
}


:deep(.thinking) {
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

:deep(.typing-indicator) {
    display: inline-flex;
    align-items: center;
}

:deep(.typing-dot) {
    width: 8px;
    height: 8px;
    background-color: #4b6cb7;
    border-radius: 50%;
    margin: 0 2px;
    animation: typing 1.4s infinite;
}

:deep(.typing-dot:nth-child(2)) {
    animation-delay: 0.2s;
}

:deep(.typing-dot:nth-child(3)) {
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
        height: 95vh;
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
