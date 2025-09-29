<template>
  <div class="form-container">
    <div class="form-card">
      <h3 class="card-title">{{ title }}</h3>

      <el-select 
        v-model="selectedOption" 
        placeholder="请选择方案"
        clearable
        filterable
        style="width: 100%;"
      >
        <el-option
          v-for="option in options"
          :key="option.id"
          :label="option.title"
          :value="option.title"
        />
      </el-select>

      <!-- 提交按钮 -->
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
    ElMessage({
      message: '请先选择一个方案',
      type: 'warning',
      duration: 2000
    });
    return;
  }

  emit('submit', { id: selectedOpt.value.id, title: selectedOpt.value.title });
  submitted.value = true;
};
</script>

<style scoped>
.form-container {
  padding: 16px;
  background-color: #f5f7fc;
  border-radius: 12px;
  border: 1px solid #dfe4ea;
  width: 100%;
  max-width: 420px;
  box-sizing: border-box;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}

.form-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  letter-spacing: 0.3px;
}

.submit-button {
  align-self: flex-end;
  height: 30px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 500;
  border-radius: 6px;
  transition: all 0.2s ease;
  opacity: 1;
}

.submit-button.is-disabled {
  background: #a0cfff !important;
  border-color: #a0cfff !important;
  color: white !important;
  opacity: 0.8;
}
</style>