<template>
  <div class="doctor-cards">
    <div v-for="doctor in props.doctors" :key="doctor.id" class="doctor-card"
      :class="{ selected: selectedDoctor?.id === doctor.id }" @click="selectDoctor(doctor)">

      <!-- 信息网格 -->
      <div class="card-info-grid">
        <!-- 第一组 -->
        <div class="info-group">


          <div class="info-item">
            <el-icon>
              <OfficeBuilding />
            </el-icon>
            <span class="label">医院名称：</span>
            <span class="value">{{ doctor.hospital || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon>
              <User />
            </el-icon>
            <span class="label">医生姓名：</span>
            <span class="value">{{ doctor.name || '暂无' }}</span>
          </div>


          <div class="info-item">
            <el-icon>
              <Medal />
            </el-icon>
            <span class="label">医生等级：</span>
            <span class="value">{{ doctor.hospitalLevel || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon>
              <User />
            </el-icon>
            <span class="label">医生职级：</span>
            <span class="value">{{ doctor.position || '暂无' }}</span>
          </div>
        </div>

        <!-- 第二组 -->
        <div class="info-group">
          <div class="info-item">
            <el-icon>
              <OfficeBuilding />
            </el-icon>
            <span class="label">医院类型：</span>
            <span class="value">{{ doctor.department || '暂无' }}</span>
          </div>
          <div class="info-item">
            <el-icon>
              <Lightning />
            </el-icon>
            <span class="label">医生风格：</span>
            <span class="value">{{ doctor.style || '暂无' }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElIcon } from 'element-plus';

const props = defineProps({
  doctors: {
    type: Array,
    required: true,
    validator: (value) => Array.isArray(value) && value.length > 0,
  },
});

const emit = defineEmits(['select']);
const selectedDoctor = ref(null);

// ✅ 点击卡片：立即选中并 emit
const selectDoctor = (doctor) => {
  selectedDoctor.value = doctor;
  emit('select', doctor);
};
</script>

<style scoped>
/* ========== 医生卡片列表容器 ========== */
.doctor-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ========== 医生卡片 ========== */
.doctor-card {
  background-color: #f0f9ff;
  border: 1px solid #bae7ff;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.doctor-card:hover {
  border-color: #409eff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.1);
}

.doctor-card.selected {
  border-color: #409eff;
  background-color: #d5f0ff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}


/* ========== 信息网格 ========== */
.card-info-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 14px;
  line-height: 1.6;
}

.info-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #333;
}

/* 图标样式 */
.info-item .el-icon {
  width: 14px;
  height: 14px;
  color: #409eff;
  flex-shrink: 0;
}


.info-item .value {
  color: #6c757d;
  font-size: 12px;
  flex-shrink: 0;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.info-item .label {
  color: #333;
  font-weight: normal;
  font-size: 14px;

}
</style>