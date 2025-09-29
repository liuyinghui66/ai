<template>
  <div class="container meeting-detail-page" style="background-color: rgba(168, 168, 181, 0.1);">
    <!-- 顶部导航（复用 MeetingHeader） -->
    <MeetingHeader title="会议详情" @back="handleBack" @close="handleClose" v-model:activeNode="activeNode" />

    <div v-if="activeNode === 'pending'">
      <div class="inner" :style="{ backgroundImage: `url(${venueImage})` }">
        <MeetingInfoCard :meeting-time="meetingTime" :meeting-id="meetingId" :tag="tag" :tag-bg="tagBg"
          :meeting-title="meetingTitle" :meeting-subtitle="meetingSubtitle" :background-image="venueImage" />
        <div class="info-section">
          <!-- 操作按钮栏 -->
          <ActionBar :buttons="actionButtons" @action-click="handleAction" />
        </div>
        <!-- 标签栏容器 -->
        <TabBar :tabs="tabs" :active-tab="activeTab" @tab-change="activeTab = $event" />
        <!-- 设置面板 -->
        <SettingItems :active-tab="activeTab" @item-click="handleItemClick" />
        <BottomTab />
      </div>
    </div>

    <div v-else class="development-message">页面开发中...</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import MeetingHeader from '@/components/meeting/MeetingHeader.vue'
import SettingItems from '@/components/meeting/SettingItems.vue'
import ActionBar from '@/components/meeting/ActionBar.vue'
import MeetingInfoCard from '@/components/meeting/MeetingInfoCard.vue'
import TabBar from '@/components/meeting/TabBar.vue'
import BottomTab from '../components/BottomTab.vue'

const venueImage = ref(new URL('@/assets/images/a.jpg', import.meta.url).href)

const activeNode = ref('pending')

// 示例数据
const meetingTime = {
  start: '08:30',
  end: '20:30',
  duration: '12h',
  date: '08-27 周五',
}
const meetingId = 'NK0012896'
const tag = '合办'
const tagBg = '#dfb179'
const meetingTitle = '海南会议申请邀请大会议程参与研究会'
const meetingSubtitle = '其他非讲者专业服务 '

const actionButtons = ref([
  { label: '提交' },
  { label: '会议复制' },
  { label: '删除会议' },
  { label: '规则校验' },
])

// 事件
const handleBack = () => { }
const handleClose = () => { }
const handleAction = (btn) => {
  console.log('点击操作：', btn.label)
}

// 标签数据
const tabs = ref([
  { label: '会议详情', value: 'detail' },
  { label: '补充信息', value: 'extra' },
])
// 当前激活标签
const activeTab = ref('detail')

// 处理设置项点击事件
const handleItemClick = (item) => {
  console.log('点击设置项：', item.label)
  // 可跳转对应设置页面
}

</script>

<style scoped>
.container {
  margin: 0;
  padding: 0;
  width: 100%;
}

.no-underline {
  text-decoration: none;
}

/* 页面级样式 */
.meeting-detail-page {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  /* 重要：为 z-index 提供上下文 */
  overflow: hidden;
}

.development-message {
  text-align: center;
  font-size: 18px;
  color: #999;
  margin-top: 50px;
}


.inner {
  position: relative;
  width: 100%;
  min-height: 230px;
  background-size: 100% 230px;
  background-repeat: no-repeat;
  margin-top: 80px;
}

/* 添加伪元素作为阴影层 */
.inner::before {
  content: '';
  background: inherit;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}
</style>
