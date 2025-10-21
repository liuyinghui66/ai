<template>
  <div
    v-for="option in props.options"
    :key="option.id"
    class="form-card"
    :class="{ active: selectedOption === option.id }"
    @click="handleCardClick(option)"
  >
    <!-- 主题标题：带图标 -->
    <div class="card-header">
      <el-icon><EditPen /></el-icon>
      <span class="card-title">主题：{{ option.title }}</span>
    </div>

    <!-- 异议点列表 -->
    <div class="questions-section">
      <h4 class="section-title">
        <el-icon><Warning /></el-icon>
        异议点
      </h4>
      <ul class="questions-list">
        <li
          v-for="(question, qIndex) in option.json_content?.questions || []"
          :key="qIndex"
          class="question-item"
        >
          {{ question }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElIcon } from 'element-plus';

const props = defineProps({
  options: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['select']);

const selectedOption = ref(null);

const handleCardClick = (option) => {
  if (selectedOption.value === option.id) return;

  selectedOption.value = option.id;

  emit('select', {
    id: option.id,
    title: option.title,
    product: option.json_content?.product,
    questions: option.json_content?.questions || []
  });
};
</script>

<style scoped>
/* 卡片容器 */
.form-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  border: 1px solid #d0d0d0;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  margin-bottom: 12px;
  background-color: #f0f8ff; /* 柔和浅蓝，更舒适 */
}

/* 卡片悬停效果 */
.form-card:hover {
  border-color: #2d4a8b;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

/* 选中状态 */
.form-card.active {
  border-color: #2d4a8b;
  background-color: #d6eaff; /* 选中时加深背景 */
  box-shadow: 0 4px 16px rgba(45, 74, 139, 0.15);
}

/* 标题区域 */
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header .el-icon {
  color: #2d4a8b;
  font-size: 18px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  letter-spacing: 0.3px;
}

/* 异议点区域 */
.section-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 500;
  color: #856404; /* 使用橙色突出“警告”类信息 */
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-title .el-icon {
  color: #856404;
}

/* 异议点列表 */
.questions-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 180px;
  overflow-y: auto;
  border-radius: 6px;
  background-color: #ffffff;
  padding: 8px;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

.question-item {
  font-size: 13px;
  color: #333;
  line-height: 1.5;
  padding: 6px 8px;
  background-color: #f8f9fa;
  border-left: 3px solid #2d4a8b;
  border-radius: 4px;
  word-break: break-word;
}

/* 小屏适配：紧凑一点 */
@media (max-width: 768px) {
  .form-card {
    padding: 14px;
    gap: 10px;
  }
  .card-title {
    font-size: 15px;
  }
  .section-title {
    font-size: 13px;
  }
  .question-item {
    font-size: 12px;
    padding: 5px 7px;
  }
}
</style>