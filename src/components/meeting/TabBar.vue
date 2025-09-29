<template>
  <div class="tab-bar-container">
    <div class="tab-bar">
      <div v-for="(tab, idx) in tabs" :key="idx" :class="{ active: activeTab === tab.value }"
        @click="handleTabClick(tab.value)">
        {{ tab.label }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

// 定义 props
// eslint-disable-next-line no-unused-vars
const props = defineProps({
  tabs: {
    type: Array,
    required: true
  },
  activeTab: {
    type: String,
    required: true
  }
});

// 定义 emit 事件
const emit = defineEmits(['tab-change']);

// 处理标签点击事件
const handleTabClick = (value) => {
  emit('tab-change', value);
};
</script>


<style scoped>
.tab-bar-container {
  background-color: #ebeaea;
  border-radius: 8px;
  padding: 6px;
  /* 内边距 */
  width: calc(40%);
  margin-left: calc(2.5%);
  box-sizing: border-box;
  margin-top: 30px;
}

.tab-bar {
  display: flex;
  gap: 10px;
}

.tab-bar>div {
  flex: 1;
  text-align: center;
  color: #282828;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  /* 添加过渡效果 */
}

.tab-bar>div.active {
  color: white;
  background-color: #dfb179;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .tab-bar-container {
    width: calc(40%);
    margin-left: calc(2.5%);
  }

  .tab-bar>div {
    padding: 6px 10px;
    font-size: 10px;
  }
}
</style>
