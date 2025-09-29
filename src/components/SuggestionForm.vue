<template>
  <div class="form-container">
    <div class="form-card">
      <h3>{{ title }}</h3>

      <el-select 
        v-model="selectedOption" 
        placeholder="请选择方案"
        style="width: 100%; "
      >
        <el-option
          v-for="option in options"
          :key="option.id"
          :label="option.title"
          :value="option.title"
        />
      </el-select>

      <!-- 靠右的小按钮 -->
      <el-button
        type="primary"
        @click="handleSubmit"
        :disabled="submitted"
        class="submit-button"
      >
        {{ submitted ? '已提交' : '提交选择' }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  options: {
    type: Array,
    required: true
  },
  title: {
    type: String,
    default: '请选择方案'
  }
});

const emit = defineEmits(['submit']);

const selectedOption = ref(null);
const submitted = ref(false);

const selectedOpt = computed(() => {
  return props.options.find(item => item.title === selectedOption.value) || null;
});


const handleSubmit = () => {
  if (submitted.value) return;
  if (!selectedOption.value) {
    ElMessage.warning('请先选择一个方案');
    return;
  }

  emit('submit', { id: selectedOpt.value.id, title: selectedOpt.value.title });
  submitted.value = true;
};
</script>

<style scoped>
.form-container {
  padding: 12px;
  border-radius: 8px;
  background-color: #f8f9ff;
  border: 1px dashed #ddd;
  width: 100%; /* 关键：宽度自适应 */
  max-width: 400px; /* 可选：防止过宽 */
  box-sizing: border-box;
}

.form-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.submit-button {
  margin-top: 8px;
  margin-left: auto;
  display: block;
  height: 24px;
  padding: 0 8px;
  font-size: 10px;
  border-radius: 4px;
}
</style>