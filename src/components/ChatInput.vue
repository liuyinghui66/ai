<template>
    <div class="input-container">
        <!-- 左侧：语音/键盘切换按钮 -->
        <el-button class="voice-toggle-btn" @click="toggleInputMode" circle>
            <el-icon size="18">
                <component :is="isVoiceMode ? 'ChatLineSquare' : 'Microphone'" />
            </el-icon>
        </el-button>

        <!-- 中间：输入区 -->
        <div class="input-wrapper" :class="{ 'voice-mode': isVoiceMode, 'active': isRecording }"
            @mousedown="handleMouseDown" @mouseup="handleMouseUp" @mouseleave="handleMouseUp"
            @touchstart.prevent="handleMouseDown" @touchend.prevent="handleMouseUp"
            @touchcancel.prevent="handleMouseUp">
            <input v-if="!isVoiceMode" ref="inputRef" type="text" class="input-field" v-model="localUserInput"
                placeholder="输入您的问题..." autocomplete="off" @keypress.enter="handleSendMessage"
                @focus="handleInputFocus" />

            <div v-else class="voice-prompt">
                {{ isRecording ? '🎙️ 正在说话...' : '按住 说话' }}
            </div>
        </div>

        <!-- 右侧：发送按钮 -->
        <el-button class="send-button" @click="handleSendMessage" icon="Top" :disabled="!localUserInput.trim()" />
    </div>

    <!-- 自定义语音识别浮层 -->
    <div v-if="isWsConnected &&(dialogStatus === 'recording' || dialogStatus === 'confirmed')" class="voice-dialog"
        :class="{ recording: dialogStatus === 'recording', confirmed: dialogStatus === 'confirmed' }">
        <div class="dialog-content">
            <template v-if="dialogStatus === 'recording'">
                <!-- 音波动画 -->
                <div class="voice-animation">
                    <div class="wave" v-for="i in 5" :key="i" :style="{ animationDelay: i * 0.12 + 's' }"></div>
                </div>
                <!-- 实时识别文本 -->
                <p class="partial-text">{{ lastPartialText }}</p>
                <!-- 等待提示 -->
                <p v-if="isWaitingFinalResult" class="waiting-hint"></p>
            </template>

            <template v-else-if="dialogStatus === 'confirmed'">
                <p class="recognized-text">{{ recognizedText }}</p>
            </template>
        </div>

        <!-- 底部按钮 -->
        <div class="dialog-footer">
            <template v-if="dialogStatus === 'recording'">
                <button class="btn-cancel" @click="handleCancelRecording">取消</button>
            </template>

            <template v-else-if="dialogStatus === 'confirmed'">
                <button class="btn-cancel" @click="onCancel">取消</button>
                <button class="btn-send" @click="onSendText">确认</button>
            </template>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue';
import { ElButton, ElIcon, ElMessage } from 'element-plus';
import config from '@/config';

// ========================
// 🔧 Props & Emits
// ========================
const props = defineProps({
    modelValue: { type: String, default: '' },
    isSending: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'send', 'focus', 'voiceRecorded']);

// ========================
// 📝 状态变量
// ========================
const isVoiceMode = ref(false);
const isRecording = ref(false);
const localUserInput = ref(props.modelValue);
const inputRef = ref(null);
const dialogStatus = ref('hidden');
const recognizedText = ref('');
const lastPartialText = ref('');
const loadPartialText = ref('');
const tempPartialText = ref('');
const historyFullText = ref('');
const isWaitingFinalResult = ref(false); // 标记是否在等待最终结果
const finalResultTimeout = ref(null); // 超时定时器
const isWsConnected = ref(false);

// 发送文本
// 发送文本（用户点击“确认”）
const onSendText = () => {
    // 把识别结果赋值给输入框
    localUserInput.value = recognizedText.value;
    emit('update:modelValue', recognizedText.value);
    isVoiceMode.value = false;
    dialogStatus.value = 'hidden';
    nextTick(() => {
        if (inputRef.value) inputRef.value.focus();
    });
};

// 取消
const onCancel = () => {
    dialogStatus.value = 'hidden';
    recognizedText.value = '';
    lastPartialText.value = '';
    tempPartialText.value = '';
    historyFullText.value = '';
    isWsConnected.value = false;
    clearFinalResultTimeout();
    if (isWaitingFinalResult.value) {
        closeWebSocket();
        isWaitingFinalResult.value = false;
    }
};

// 🔇 音频与通信
let audioContext = null;
let mediaStream = null;
let sourceNode = null;
let workletNode = null;
let websocket = null;

const sessionId = localStorage.getItem('currentSessionId');
const token = JSON.parse(localStorage.getItem('access_token'));
const tokenValue = token.value.startsWith('Bearer ') ? token.value.split(' ')[1] : token.value;

const buildWebSocketUrl = () => {
    let baseUrl = config.wsBaseUrl.replace(/\/$/, '');
    let endpoint = config.sttWs.replace(/^\//, '').replace(/\/$/, '');
    let path = sessionId ? `${endpoint}/${encodeURIComponent(sessionId)}` : endpoint;
    const tokenPart = `token=${encodeURIComponent(tokenValue)}`;
    return `${baseUrl}/${path}?${tokenPart}`;
};

const WS_URL = buildWebSocketUrl();

// 同步 modelValue
watch(() => props.modelValue, (newVal) => {
    localUserInput.value = newVal;
});

watch(localUserInput, (newVal) => {
    emit('update:modelValue', newVal);
});

// ========================
// 🎙️ 切换输入模式
// ========================
const toggleInputMode = () => {
    isVoiceMode.value = !isVoiceMode.value;
    if (!isVoiceMode.value && inputRef.value) {
        nextTick(() => inputRef.value.focus());
    }
};

// ========================
// 🖱️ 开始录音
// ========================
const handleMouseDown = () => {
    if (!isVoiceMode.value) return;
    startRecording();
};

// ========================
// 🖱️ 停止录音
// ========================
const handleMouseUp = () => {
    if (isVoiceMode.value && isRecording.value) {
        stopRecording();
    }
};

// ========================
// 🔊 开始录音
// ========================
const startRecording = async () => {
    if (isRecording.value) return;
    // 重置所有状态
    dialogStatus.value = 'recording';
    lastPartialText.value = '';
    loadPartialText.value = '';
    recognizedText.value = '';
    tempPartialText.value = '';
    historyFullText.value = '';
    isWaitingFinalResult.value = false;
    clearFinalResultTimeout();

    isRecording.value = true;
    dialogStatus.value = 'recording';

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: { sampleRate: 16000, channelCount: 1 }
        });
        mediaStream = stream;

        audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
        await audioContext.audioWorklet.addModule('/worklets/pcm-processor.js');

        sourceNode = audioContext.createMediaStreamSource(stream);
        workletNode = new AudioWorkletNode(audioContext, 'pcm-processor');
        workletNode.port.onmessage = (event) => {
            if (websocket && websocket.readyState === WebSocket.OPEN) {
                websocket.send(event.data);
            }
        };

        sourceNode.connect(workletNode);
        workletNode.connect(audioContext.destination);

        // 建立 WebSocket
        websocket = new WebSocket(WS_URL);

        websocket.onopen = () => {
            console.log('🟢 WebSocket 已连接');
            isWsConnected.value = true;
        };

        websocket.onmessage = (event) => {
            let data;
            try {
                data = JSON.parse(event.data);
            } catch {
                return;
            }

            if (data.type === 'stt_result' && typeof data.result === 'string') {
                const result = data.result.trim();

                if (data.is_partial) {
                    // 临时结果：拼接历史文本
                    tempPartialText.value = result;
                    lastPartialText.value = historyFullText.value + tempPartialText.value;
                } else {
                    // 最终结果：追加到历史文本 + 清理等待状态
                    historyFullText.value += result;
                    tempPartialText.value = '';
                    loadPartialText.value = historyFullText.value;
                    recognizedText.value = loadPartialText.value;
                    lastPartialText.value = historyFullText.value;

                    // 收到最终结果，立即关闭连接
                    if (isWaitingFinalResult.value) {
                        clearFinalResultTimeout();
                        closeWebSocket();
                        isWaitingFinalResult.value = false;
                        dialogStatus.value = 'confirmed';
                    }
                }
            }
        };

        websocket.onerror = () => {
            ElMessage.error('语音识别连接失败');
            dialogStatus.value = 'hidden';
            clearFinalResultTimeout();
        };

        websocket.onclose = () => {
            console.log('🔴 WebSocket 已关闭');
            clearFinalResultTimeout();
        };

    } catch (err) {
        isRecording.value = false;
        dialogStatus.value = 'hidden';
        ElMessage.warning('无法访问麦克风，请检查权限');
        clearFinalResultTimeout();
    }
};

// ========================
// 🛑 停止录音
// ========================
const stopRecording = () => {
    if (!isRecording.value) return;
    isRecording.value = false;

    // 1. 先停止音频采集（不再发送新的音频数据）
    if (workletNode) {
        workletNode.disconnect();
        workletNode.port.onmessage = null;
        workletNode = null;
    }
    if (sourceNode) sourceNode.disconnect();
    if (audioContext) audioContext.close().then(() => (audioContext = null));
    if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = null;
    }

    // 2. 标记为“等待最终结果”，不立即关闭WebSocket
    isWaitingFinalResult.value = true;
    dialogStatus.value = 'recording';

    // 3. 启动超时保护：3秒后仍未收到最终结果，主动关闭连接
    finalResultTimeout.value = setTimeout(() => {
        if (isWaitingFinalResult.value) {
            console.log('⏱️ 等待最终结果超时，主动关闭连接');
            closeWebSocket();
            isWaitingFinalResult.value = false;
            // 超时后用已接收的文本作为最终结果
            recognizedText.value = historyFullText.value + tempPartialText.value;
            dialogStatus.value = 'confirmed';
        }
    }, 2000); // 超时时间可调整（建议2-5秒）
};

// ========================
// 📤 发送消息
// ========================
const handleSendMessage = () => {
    const message = localUserInput.value.trim();
    if (!message || props.isSending) return;
    emit('send', message);
};

// 取消录音
const handleCancelRecording = () => {
    stopRecording();
    dialogStatus.value = 'hidden';
    // 清理所有文本状态
    lastPartialText.value = '';
    loadPartialText.value = '';
    recognizedText.value = '';
    tempPartialText.value = '';
    historyFullText.value = '';
    // 清理等待状态和定时器
    isWaitingFinalResult.value = false;
    clearFinalResultTimeout();
    // 立即关闭连接
    if (websocket) closeWebSocket();
};

// ========================
// 🎯 聚焦处理
// ========================
const handleInputFocus = () => {
    emit('focus');
};

// ========================
// 🧹 组件卸载清理
// ========================
onUnmounted(() => {
    clearFinalResultTimeout();
    if (websocket) closeWebSocket();
    if (workletNode) workletNode.disconnect();
    if (sourceNode) sourceNode.disconnect();
    if (audioContext) audioContext.close();
    if (mediaStream) mediaStream.getTracks().forEach(t => t.stop());
});

// ========================
// 🛠️ 工具函数
// ========================
// 关闭WebSocket连接
const closeWebSocket = () => {
    if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.close(1000, '用户松手/超时，关闭录音连接');
    }
    websocket = null;
};

// 清理超时定时器
const clearFinalResultTimeout = () => {
    if (finalResultTimeout.value) {
        clearTimeout(finalResultTimeout.value);
        finalResultTimeout.value = null;
    }
};
</script>

<style scoped>
/* 输入区域容器 */
.input-container {
    position: absolute;
    width: 100%;
    bottom: 60px;
    left: 0;
    right: 0;
    height: 60px;
    padding: 6px;
    background-color: white;
    border-top: 1px solid #e0e0e0;
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    z-index: 10;
    backdrop-filter: blur(4px);
}

/* 左侧语音/键盘切换按钮 */
.voice-toggle-btn {
    width: 38px;
    height: 38px;
    border: none;
    background: #f5f7fb;
    color: #409eff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
}

.voice-toggle-btn:hover {
    background: #eef2fc;
    transform: scale(1.05);
}

/* 中间输入区域 */
.input-wrapper {
    flex: 1;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f9f9f9;
    border-radius: 22px;
    padding: 0 16px;
    box-shadow: 0 1px 5px rgba(0, 0, 0, 0.05);
    border: 1px solid #e0e0e0;
    cursor: pointer;
    user-select: none;
    transition: all 0.2s ease;
}

.input-wrapper.voice-mode {
    background: linear-gradient(135deg, #e6f4ff, #f0f8ff);
    border-color: #a0d8ff;
    color: #007aff;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(0, 120, 255, 0.15);
}

.input-wrapper.active {
    transform: scale(1.03);
}

.input-wrapper::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    background: rgba(64, 158, 255, 0.1);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
    transition: width 0.6s, height 0.6s;
    opacity: 0;
}

.input-wrapper:active::after,
.input-wrapper.active::after {
    width: 180px;
    height: 180px;
    opacity: 1;
}

/* 输入框样式 */
.input-field {
    flex: 1;
    height: 100%;
    border: none;
    outline: none;
    font-size: 14px;
    background: transparent;
    color: #333;
}

/* 发送按钮 */
.send-button {
    width: 38px;
    height: 38px;
    padding: 0;
    background-color: #4d5d8e;
    color: white;
    border: none;
    border-radius: 50%;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
}

.send-button:hover:not(:disabled) {
    background-color: #40507d;
    transform: scale(1.05);
}

.send-button:disabled {
    background-color: #ccc;
    cursor: not-allowed;
    transform: none;
}

/* =============================
   🎤 语音识别浮层
   ============================= */

.voice-dialog {
    position: absolute;
    bottom: 120px;
    left: 50%;
    transform: translateX(-50%);
    width: 90%;
    max-width: 90vw;
    background-color: white;
    border-radius: 16px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    overflow: hidden;
    z-index: 1000;
    animation: dialog-slide-up 0.3s ease-out;
}

@keyframes dialog-slide-up {
    from {
        opacity: 0;
        transform: translateX(-50%) translateY(12px);
    }

    to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
    }
}

/* 内容区 */
.dialog-content {
    padding: 24px 20px;
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100px;
}

/* 等待提示 */
.waiting-hint {
    font-size: 12px;
    color: #666;
    margin: 5px 0 0 0;
    font-style: italic;
}

/* 音波动画 */
.voice-animation {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 60px;
    gap: 6px;
    margin: 10px 0;
}

.wave {
    width: 6px;
    background: linear-gradient(to top, #409eff, #6fb0ff);
    border-radius: 2px;
    opacity: 0.8;
    animation: wave-bounce 1s ease-in-out infinite alternate;
    height: 10px;
}

.wave:nth-child(1) {
    animation-delay: 0s;
    height: 15px;
}

.wave:nth-child(2) {
    animation-delay: 0.1s;
    height: 20px;
}

.wave:nth-child(3) {
    animation-delay: 0.2s;
    height: 25px;
}

.wave:nth-child(4) {
    animation-delay: 0.3s;
    height: 20px;
}

.wave:nth-child(5) {
    animation-delay: 0.4s;
    height: 15px;
}

@keyframes wave-bounce {
    from {
        transform: scaleY(0.2);
    }

    to {
        transform: scaleY(1);
    }
}

/* 实时识别文本 */
.partial-text {
    font-size: 14px;
    color: #333;
    margin-top: 8px;
    min-height: 20px;
    font-weight: 500;
    word-break: break-word;
    line-height: 1.4;
}

/* 最终识别结果 */
.recognized-text {
    font-size: 16px;
    color: #333;
    margin: 0;
    word-break: break-word;
    line-height: 1.5;
}

/* 底部按钮栏 */
.dialog-footer {
    display: flex;
    justify-content: space-around;
    padding: 14px 16px;
    background-color: #f8f8f8;
    border-top: 1px solid #eaeaea;
    gap: 12px;
}

.dialog-footer button {
    flex: 1;
    padding: 8px 12px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 70px;
}

.btn-cancel {
    background-color: #fff;
    color: #666;
    border: 1px solid #ddd;
}

.btn-cancel:hover {
    background-color: #f2f2f2;
}

.btn-send {
    background-color: #007aff;
    color: white;
}

.btn-send:hover {
    background-color: #005edc;
}

/* 状态高度 */
.voice-dialog.recording {
    min-height: 150px;
}

.voice-dialog.confirmed {
    min-height: 130px;
}
</style>
    