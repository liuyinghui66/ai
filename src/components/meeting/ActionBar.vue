<template>
  <div class="action-bar">
    <div class="action-container">
      <button v-for="(btn, idx) in buttons" :key="idx" class="action-btn" :class="{ 'with-badge': btn.badge }"
        @click="handleClick(btn)">
        <el-icon v-if="btn.icon" class="icon">
          <component :is="resolveIcon(btn.icon)" />
        </el-icon>
        {{ btn.label }}
        <span class="badge" v-if="btn.badge">{{ btn.badge }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

// eslint-disable-next-line no-unused-vars
const props = defineProps({
  buttons: { type: Array, required: true }
})

const emit = defineEmits(['action-click'])

const handleClick = (button) => {
  emit('action-click', button)
}

// 将 icon 名转为首字母大写，匹配 Element Plus 图标组件名
const resolveIcon = (iconName) => {
  return iconName.charAt(0).toUpperCase() + iconName.slice(1).toLowerCase()
}
</script>

<style scoped>
/* 设置根元素的字体大小 */
html {
  font-size: 15px;
}

.action-bar {
  display: flex;
  justify-content: center;
  margin: 0;
}

.action-container {
  display: flex;
  background-color: #dfb179;
  /* 按钮背景色 */
  border-radius: 8px;
  overflow: hidden;
  width: calc(95%);
  max-width: calc(95%);
  margin: 0 auto;
  /* 水平居中 */
  box-shadow: 0 4px 6px rgba(166, 133, 93, 0.8);
  /* 添加褐色阴影 */
  margin-top: -10px;
}

.action-btn {
  flex: 1;
  padding: 10px 20px;
  border: none;
  color: #fff;
  /* 文字颜色 */
  cursor: pointer;
  text-align: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  /* 按钮内部透明背景 */
  font-size: 1rem;
  /* 使用相对单位 */
}

/* 使用 ::after 创建短竖线 */
.action-btn:not(:last-child)::after {
  content: '';
  position: absolute;
  right: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 16px;
  background-color: rgba(230, 228, 228, 0.5);
  /* 短竖线的颜色 */
}

.el-icon {
  margin-right: 5px;
  font-size: 1.2rem;
  /* 图标大小也使用相对单位 */
}



/* 针对手机端的样式 */
@media (max-width: 768px) {
  html {
    font-size: 12px;
    /* 在手机端减小基础字体大小 */
  }

  .action-btn {
    padding: 8px 16px;
    /* 调整内边距 */
    font-size: 0.8rem;
    /* 在手机端减小字体大小 */
  }

  .el-icon {
    font-size: 1rem;
    /* 减小图标大小 */
  }

  .action-container {
    width: 95%;
    max-width: 95%;
  }


}

@media (max-width: 480px) {
  html {
    font-size: 10px;
  }

  .action-btn {
    padding: 6px 12px;
    font-size: 0.6rem;
  }

  .el-icon {
    font-size: 0.9rem;
  }


}
</style>
