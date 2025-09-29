<template>
  <div class="info-card-container">
    <!-- 右上角的等待执行标签 -->
    <div class="waiting-status-container">
      <div class="waiting-status">
        <el-icon :size="16" color="#fff" class="waiting-icon">
          <Clock />
        </el-icon>
        等待执行
      </div>
    </div>

    <div class="info-card">
      <!-- 左侧时间区域 -->
      <div class="card-time">
        <!-- 开始时间 -->
        <p class="start-time">
          {{ meetingTime.start }}<br>
          <span class="date">{{ meetingTime.date }}</span>
        </p>
        <!-- 持续时间 -->
        <span class="duration">{{ meetingTime.duration }}</span>
        <!-- 结束时间 -->
        <p class="end-time">
          {{ meetingTime.end }}<br>
          <span class="date">{{ meetingTime.date }}</span>
        </p>
      </div>

      <!-- 右侧内容区域 -->
      <div class="card-content">
        <div class="card-header">
          <span class="meeting-id">{{ meetingId }}</span>
          <span class="tag" :style="{ background: tagBg }">{{ tag }}</span>
        </div>
        <h2 class="meeting-title">{{ meetingTitle }}</h2>
        <p class="meeting-subtitle">{{ meetingSubtitle }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';
import { Clock } from '@element-plus/icons-vue';

// eslint-disable-next-line no-unused-vars
const props = defineProps({
  backgroundImage: { type: String, required: true },
  meetingTime: { type: Object, required: true },
  meetingId: { type: String, required: true },
  tag: { type: String, required: true },
  tagBg: { type: String, required: true },
  meetingTitle: { type: String, required: true },
  meetingSubtitle: { type: String, required: true }
});
</script>

<style scoped>
/* 等待执行标签容器 */
.waiting-status-container {
  position: absolute;
  top: 12px;
  right: 0px;
  z-index: 1;

}

/* 等待执行标签 */
.waiting-status {
  display: flex;
  align-items: center;
  background-color: #dfb179;
  color: white;
  padding: 2px 5px;
  border-radius: 8px;
}

.waiting-icon {
  margin-right: 5px;
  /* 图标与文本之间的间距 */
}

/* 针对小屏幕设备的样式调整 */
@media (max-width: 600px) {
  .waiting-status-container {
    top: 12px;
    right: 0px;
  }

  .waiting-status {
    font-size: 0.875em;
    padding: 1px 3px;
  }

  .waiting-icon {
    margin-right: 3px;
  }
}

/* 信息卡片容器 */
.info-card-container {
  position: relative;
  overflow: hidden;
  min-height: 100px;

  /* 设置宽度和最大宽度为 95% */
  width: calc(95%);
  max-width: calc(95%);

  /* 左右居中 */
  margin-left: auto;
  margin-right: auto;

}

.info-card-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: inherit;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  z-index: -1;
}

/* 会议信息卡片 */
.info-card {
  display: flex;
  gap: 20px;
  padding: 1px;
  background: rgba(168, 168, 181, 0.4);
  border-radius: 8px;
  margin: 12px 0;
  position: relative;
  /* 添加相对定位 */
}

/* 时间区域 */
.card-time {
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  align-items: center;
}

/* 开始时间 */
.start-time {
  font-size: 1rem;
  color: #fff;
  font-weight: bold;
  line-height: 1.2;
  margin-left: 10px;
}

/* 结束时间 */
.end-time {
  font-size: 1rem;
  color: #fff;
  font-weight: bold;
  line-height: 1.2;
  margin-left: 10px;
}

/* 日期 */
.date {
  font-size: 0.75rem;
  color: #d9d7d7;
  margin-top: 2px;
}

/* 持续时间 */
.duration {
  font-size: 0.75rem;
  color: rgba(234, 234, 242, 0.5);
  background-color: rgba(168, 168, 181, 0.3);
  padding: 3px 8px;
  border-radius: 20px;
  font-weight: 500;
  margin-left: 5px;
  display: inline-block;
}

/* 内容区域 */
.card-content {
  flex: 1;
}

.card-header {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
}

.meeting-id {
  color: #d9d7d7;
  font-size: 12px;
  margin-top: 10px;
}

.tag {
  padding: 0.5px 3px;
  border-radius: 4px;
  color: #fff;
  font-size: 12px;
  margin-top: 8px;
}

.meeting-title {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 0;
}

.meeting-subtitle {
  color: #d9d7d7;
  font-size: 12px;
  margin-bottom: 10px;
}

/* 使用伪元素创建竖线 */
.info-card::before {
  content: '';
  position: absolute;
  left: 75px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 60px;
  background-color: #fff;
  z-index: 1;
}
</style>
