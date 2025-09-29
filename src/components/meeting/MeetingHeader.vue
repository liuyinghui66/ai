<template>
  <div class="status-container">
    <div class="status-bar">
      <!-- 已完成节点 -->
      <div class="status-node done" :class="{ 'active': activeNode === 'done' }" @click="setActiveNode('done')">
        <div class="node-dot">
          <el-icon class="icon check-icon" :class="{ 'active-icon': activeNode === 'done' }">
            <Check />
          </el-icon>
        </div>
        <div class="node-label">会议信息</div>
      </div>

      <!-- 进度线 -->
      <div class="progress-line"></div>

      <!-- 待执行节点 -->
      <div class="status-node pending" :class="{ 'active': activeNode === 'pending' }"
        @click="setActiveNode('pending')">
        <div class="node-dot">
          <el-icon class="icon refresh-icon" :class="{ 'active-icon': activeNode === 'pending' }">
            <Refresh />
          </el-icon>
        </div>
        <div class="node-label">等待执行</div>
        <div class="sub-label">报名中</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Check, Refresh } from '@element-plus/icons-vue'
import { defineProps, defineEmits } from 'vue'

// 定义 props 接收父组件传入的 activeNode
const props = defineProps({
  activeNode: {
    type: String,
    default: ''
  }
})

// 定义 emits 用于通知父组件值变化
const emit = defineEmits(['update:activeNode'])

// 设置激活节点
const setActiveNode = (node) => {
  emit('update:activeNode', node) // 直接发送 'done' 或 'pending'
}
</script>

<style scoped>
/* 主容器 */
.status-container {
  width: 100%;
  margin: 0 auto;
  position: relative;
}

/* 状态条布局 */
.status-bar {
  position: fixed;
  /* 固定在顶部 */
  top: 0;
  /* 顶部位置 */
  left: 0;
  /* 左边位置 */
  right: 0;
  /* 右边位置 */
  height: 100px;
  /* 高度 */
  background-color: #4d5d8e;
  /* 背景颜色 */
  z-index: 10;
  /* 确保在其他元素之上 */
  width: 100%;
}

/* 状态节点通用样式 - 使用绝对定位 */
.status-node {
  position: absolute;
  /* 精确计算垂直居中 */
  top: calc(50% - 28px);
  transform: translateX(-50%);
  /* 水平定位时使用 */
  z-index: 2;
  text-align: center;
  width: 80px;
  cursor: pointer;
  transition: all 0.3s ease;
}

/* 节点1 */
.status-node.done {
  left: 30%;
}

/* 节点2 */
.status-node.pending {
  left: 70%;
}

/* 激活状态样式 */
.status-node.active {
  z-index: 3;
}

/* 节点圆点 - 精确尺寸和定位 */
.node-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #d7e0da;
  font-weight: bold;
  margin: 0 auto 6px;
  /* 水平居中，底部间距 */
  background-color: #edeff0;
  color: #999;
  transition: background-color 0.3s ease;
}

/* 激活状态下的圆点背景颜色 */
.status-node.active .node-dot {
  background-color: #fff;
}

/* 待执行节点的圆点样式 */
.status-node.pending .node-dot {
  background-color: #E5EAF2;
}

/* 图标样式 */
.icon {
  color: #999;
  transition: color 0.3s ease;
}

/* 激活状态下的图标颜色 */
.active-icon {
  color: yellow;
}

/* 节点文字标签 */
.node-label {
  font-size: 14px;
  color: #d7e0da;
  margin-bottom: 4px;
  transition: all 0.3s ease;
}

/* 激活状态的文字样式 */
.status-node.active .node-label {
  color: #fff;
  font-size: 16px;
  /* 变大两个号 */
}

/* 报名中子标签 */
.sub-label {
  font-size: 11px;
  color: #999;
  transition: all 0.3s ease;
}

/* 激活状态的子标签样式 */
.status-node.active .sub-label {
  color: #fff;
  font-size: 13px;
  /* 变大两个号 */
}

/* 进度线 */
.progress-line {
  position: absolute;
  top: calc(35% - 2px);
  left: 35%;
  right: 35%;
  height: 4px;
  background-color: #E5EAF2;
  z-index: 1;
}

@media (max-width: 768px) {
  .status-bar {
    height: 80px;
  }

  /* 手机端 */
  .status-node {
    top: calc(50% - 25px);
    width: 60px;
    /* 缩小宽度 */
  }

  .node-dot {
    width: 15px;
    /* 圆点变小 */
    height: 15px;
  }

  .progress-line {
    top: calc(35% - 8px);
    /* 线条变细 */
    left: 35%;
    right: 35%;
    height: 2px;
    /* 线条变细 */
  }

  .node-label {
    font-size: 12px;
  }

  .sub-label {
    font-size: 10px;
  }

  /* 响应式激活状态样式 */
  .status-node.active .node-label {
    font-size: 14px;
    /* 手机端变大两个号 */
  }

  .status-node.active .sub-label {
    font-size: 12px;
    /* 手机端变大两个号 */
  }
}
</style>