<template>
  <div class="doctor-cards">
    <div
      v-for="doctor in props.doctors"
      :key="doctor.id"
      class="doctor-card"
      :class="{ selected: selectedDoctor?.id === doctor.id }"
      @click="selectDoctor(doctor)"
    >
      <!-- 信息网格 -->
      <div class="card-info-grid">
        <!-- 第一组 -->
        <div class="info-group">
          <div class="info-item">
            <el-icon><OfficeBuilding /></el-icon>
            <span class="label">医院名称：</span>
            <span class="value">{{ doctor.hospital || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon><User /></el-icon>
            <span class="label">医生姓名：</span>
            <span class="value">{{ doctor.name || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon><Medal /></el-icon>
            <span class="label">医生等级：</span>
            <span class="value">{{ doctor.hospitalLevel || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon><User /></el-icon>
            <span class="label">医生职级：</span>
            <span class="value">{{ doctor.position || '暂无' }}</span>
          </div>
        </div>

        <!-- 第二组 -->
        <div class="info-group">
          <div class="info-item">
            <el-icon><OfficeBuilding /></el-icon>
            <span class="label">科室：</span>
            <span class="value">{{ doctor.department || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon><Lightning /></el-icon>
            <span class="label">医生风格：</span>
            <span class="value">{{ doctor.style || '暂无' }}</span>
          </div>
        </div>
      </div>

      <!-- 选中状态标记（可选） -->
      <div v-if="selectedDoctor?.id === doctor.id" class="selected-badge">
        <el-icon><Check /></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElIcon } from 'element-plus';
import { Check, OfficeBuilding, User, Medal, Lightning } from '@element-plus/icons-vue';

const props = defineProps({
  doctors: {
    type: Array,
    required: true,
    validator: (value) => Array.isArray(value) && value.length > 0,
  },
});

const emit = defineEmits(['select']);
const selectedDoctor = ref(null);

const selectDoctor = (doctor) => {
  selectedDoctor.value = doctor;
  emit('select', doctor);
};
</script>

<style scoped>
/* ========== 卡片容器 ========== */
.doctor-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ========== 医生卡片 ========== */
.doctor-card {
  position: relative;
  background-color: #f0f8ff; /* 统一浅蓝背景 */
  border: 1px solid #d0d0d0;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.doctor-card:hover {
  border-color: #2d4a8b;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(45, 74, 139, 0.1);
}

.doctor-card.selected {
  border-color: #2d4a8b;
  background-color: #d6eaff;
  box-shadow: 0 4px 16px rgba(45, 74, 139, 0.15);
}

/* ========== 信息网格 ========== */
.card-info-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
}

/* 图标 */
.info-item .el-icon {
  color: #2d4a8b;
  font-size: 16px;
  flex-shrink: 0;
}

/* 标签 */
.label {
  font-weight: 500;
  color: #2c3e50;
  font-size: 14px;
  white-space: nowrap;
}

/* 值 */
.value {
  color: #555;
  font-size: 13px;
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

/* ========== 选中角标（增强反馈） ========== */
.selected-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #2d4a8b;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
}

/* ========== 响应式适配 ========== */
@media (max-width: 768px) {
  .doctor-card {
    padding: 14px;
  }
  .info-item {
    gap: 6px;
  }
  .label {
    font-size: 13px;
  }
  .value {
    font-size: 12px;
  }
}
</style>