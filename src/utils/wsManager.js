// src/utils/wsManager.js
class WebSocketManager {
    constructor() {
        this.ws = null;
        this.url = '';
        this.token = '';
        this.reconnectInterval = 3000;
        this.maxReconnectAttempts = 10;
        // this.reconnectAttempts = 0;
        this.listeners = new Set();
        this.isConnected = false;

        // --- 心跳配置：只发 ping ---
        this.heartbeatInterval = 5000; // 每5秒发一次 ping
        this.heartbeatTimer = null;
    }

    /**
     * 连接 WebSocket（带防重复连接锁）
     */
    connect(url, token) {
        // ✅ 如果已经连接 或 正在连接，直接返回
        if (this.isConnected || this.isConnecting) {
            console.log('[WS] 已连接');
            return;
        }

        this.url = url;
        this.token = token;


        if (this.ws) {
            this.ws.close();
        }

        console.log('[WS] 正在连接...');
        const currentSessionId = localStorage.getItem('currentSessionId') || '';

        const fullUrl = currentSessionId
            ? `${url}&token=${token}`  
            : `${url}?token=${token}`;  

        this.ws = new WebSocket(fullUrl);

        this.ws.onopen = () => {
            console.log('[WS] 连接成功');
            this.isConnected = true;
            // this.reconnectAttempts = 0;
            this.notify({ type: 'open' });

            // --- 开始心跳 ---
            this.startHeartbeat();
        };

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.notify({ type: 'message', data });
            } catch (e) {
                console.error('[WS] 消息解析失败', e);
            }
        };

        this.ws.onclose = () => {
            console.log('[WS] 连接关闭');
            this.isConnected = false;
            this.notify({ type: 'close' });
            this.cleanupHeartbeat();
            // this.attemptReconnect();
        };

        this.ws.onerror = (err) => {
            console.error('[WS] 发生错误', err);
            this.notify({ type: 'error', error: err });
        };
    }

    // --- 开始定时发送 ping ---
    startHeartbeat() {
        this.cleanupHeartbeat();

        this.heartbeatTimer = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                try {
                    this.ws.send(JSON.stringify({ type: 'ping' }));
                } catch (e) {
                    console.warn('[WS] 发送 ping 时出错', e);
                }
            }
        }, this.heartbeatInterval);
    }

    // --- 清理心跳 ---
    cleanupHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }

    /**
     * 尝试重连（自动）
     */
    // attemptReconnect() {
    //     if (this.isConnected || this.isConnecting) return;

    //     if (this.reconnectAttempts < this.maxReconnectAttempts) {
    //         this.reconnectAttempts++;

    //         setTimeout(() => {
    //             console.log(`[WS] 第 ${this.reconnectAttempts} 次重连...`);
    //             this.connect(this.url, this.token);
    //         }, this.reconnectInterval);
    //     } else {
    //         console.error('[WS] 重连次数已达上限，停止重连');
    //     }
    // }

    /**
     * 发送消息
     */
    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        } else {
            console.warn('[WS] 未连接或连接中，无法发送:', data);
        }
    }

    /**
     * 添加监听器
     */
    addListener(listener) {
        this.listeners.add(listener);
    }

    /**
     * 移除监听器
     */
    removeListener(listener) {
        this.listeners.delete(listener);
    }

    /**
     * 通知所有监听器
     */
    notify(message) {
        this.listeners.forEach((cb) => {
            try {
                cb(message);
            } catch (e) {
                console.error('[WS] 监听器回调出错', e);
            }
        });
    }

    /**
     * 主动关闭连接（可用于登出）
     */
    close() {
        this.cleanupHeartbeat();
        if (this.ws) {
            this.ws.close();
        }
        this.listeners.clear();
        this.isConnected = false;
        this.isConnecting = false;
    }
}

// 导出单例
export default new WebSocketManager();