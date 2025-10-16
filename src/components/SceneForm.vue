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
          <span>{{ question }}</span>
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

// 当前选中的主题 ID
const selectedOption = ref(null);

// 处理点击卡片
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
.form-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border: 1px solid #ddd;
  border-radius: 10px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 12px; /* 卡片之间的空隙 */
  background-color: #e6f7ff; /* 统一设置为浅蓝色背景 */
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: flex-start; 
  gap: 6px;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}
.form-card:hover {
  border-color: #409eff;
  transform: translateY(-1px);
}

.form-card.active {
  border-color: #409eff;
  background-color: #bae7ff; /* 可选：选中时用更深一点的蓝色 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-title {
  margin: 0 0 6px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  letter-spacing: 0.3px;
  text-align: left; 
}

.section-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  text-align: left;
}

.questions-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 180px;
  overflow-y: auto;
}

.question-item {
  font-size: 13px;
  color: #555;
  line-height: 1.4;
  padding: 4px 6px;
  background-color: #ffffffcc; /* 半透明白色，适应蓝色背景 */
  border-radius: 4px;
}

</style>