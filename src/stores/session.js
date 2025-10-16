// src/stores/session.js
import { defineStore } from 'pinia';

export const useSessionStore = defineStore('session', {
  state: () => ({
    activeSessionId: localStorage.getItem('activeSessionId') || null
  }),
  actions: {
    setActiveSessionId(id) {
      this.activeSessionId = id;
      if (id) {
        localStorage.setItem('activeSessionId', id);
      } else {
        localStorage.removeItem('activeSessionId');
      }
  },
    
    /**
     * 清除当前会话 ID
     */
    clearActiveSessionId() {
      this.activeSessionId = null;
    },
    getSessionMessages(sessionId) {
      return this.sessions[sessionId] || [];
    },
    getAverageScore(sessionId) {
      const messages = this.getSessionMessages(sessionId);
      for (const msg of messages) {
        if (msg.type === 'ai' && msg.chartType === 'radar' && msg.chartData?.averageScore != null) {
          return Number(msg.chartData.averageScore);
        }
      }
      return null; // 未评分
    }
  },
  // 持久化（刷新页面不丢失）
  persist: true 
});