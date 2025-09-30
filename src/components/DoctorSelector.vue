<template>
    <div class="doctor-selector">

        <!-- 主卡片：点击展开选择 -->
        <div class="doctor-card-input" @click="openPopover">
            <!-- 头像区域 -->
            <div class="doctor-avatar-wrapper">
                <img v-if="selectedDoctor && selectedDoctor.avatar" :src="selectedDoctor.avatar" alt="头像"
                    class="doctor-avatar" @error="onAvatarError" />
                <div v-else class="avatar-placeholder">+</div>
            </div>

            <!-- 文字信息区 -->
            <div class="card-content">
                <div class="card-header">
                    <span class="doctor-name">{{ selectedDoctor?.name || '请选择医生' }}</span>
                    <el-icon class="arrow-down" :class="{ rotate: popoverVisible }">
                        <ArrowDown />
                    </el-icon>
                </div>

                <!-- 信息表格 -->
                <div class="card-info-grid">
                    <div class="info-item">
                        <span class="label">医院等级</span>
                        <span class="value">{{ selectedDoctor?.hospitalLevel || '—' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">医生职位</span>
                        <span class="value">{{ selectedDoctor?.position || '—' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">所属科室</span>
                        <span class="value">{{ selectedDoctor?.department || '—' }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">问诊风格</span>
                        <span class="value">{{ selectedDoctor?.style || '—' }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 弹窗：医生列表 -->
        <el-popover ref="popoverRef" v-model:visible="popoverVisible" placement="bottom-start" :width="400"
            popper-class="doctor-popover" :teleported="false">
            <div class="doctor-list">
                <div v-for="doctor in doctors" :key="doctor.id" class="doctor-item" @click="selectDoctor(doctor)">
                    <img v-if="doctor.avatar" :src="doctor.avatar" alt="头像" class="doctor-avatar"
                        @error="onAvatarError" />
                    <div class="doctor-details">
                        <div class="doctor-name">{{ doctor.name }}</div>
                        <div class="doctor-meta">
                            {{ doctor.hospitalLevel }} · {{ doctor.position }} · {{ doctor.department }}
                        </div>
                    </div>
                </div>
            </div>
        </el-popover>

        <!-- 提交按钮 -->
        <el-button type="primary" @click="submit" :disabled="!selectedDoctor || submitted" class="submit-button">
            {{ submitted ? '已提交' : '提交选择' }}
        </el-button>
    </div>
</template>

<script setup>
import { ref, nextTick } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';

defineProps({
    title: {
        type: String,
        default: '请选择医生'
    },
    doctors: {
        type: Array,
        required: true,
        validator: (value) => Array.isArray(value) && value.length > 0
    }
});

const emit = defineEmits(['select']);

const popoverVisible = ref(false);
const selectedDoctor = ref(null);
const popoverRef = ref(null);
const submitted = ref(false);

const onAvatarError = (event) => {
    event.target.src = '../src/assets/image.png';
};

const openPopover = () => {
    popoverVisible.value = true;
};

const selectDoctor = (doctor) => {
    selectedDoctor.value = doctor;
    nextTick(() => {
        popoverVisible.value = false;
    });
};

const submit = () => {
    if (!selectedDoctor.value || submitted.value) return;
    emit('select', selectedDoctor.value);
    submitted.value = true;
};
</script>

<style scoped>
.doctor-selector {
    padding: 16px;
    background: #f5f7fc;
    border: 1px solid #dfe4ea;
    border-radius: 12px;
    font-family: 'Helvetica Neue', Arial, sans-serif;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
}

/* 主卡片 */
.doctor-card-input {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 16px;
    background: #ffffff;
    border: 1px solid #ced4da;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.25s ease;
    min-height: 96px;
}

.doctor-card-input:hover {
    border-color: #0a6fd8;
    box-shadow: 0 2px 6px rgba(10, 111, 216, 0.12);
    transform: translateY(-1px);
}

/* 头像区域 */
.doctor-avatar-wrapper {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    overflow: hidden;
    border: 1px solid #ddd;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0f2f5;
}

.doctor-avatar {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.avatar-placeholder {
    font-size: 18px;
    color: #999;
    font-weight: bold;
}

/* 内容主体 */
.card-content {
    flex: 1;
    min-width: 0;
    /* 防止文本溢出 */
}

.card-header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
}

.doctor-name {
    font-size: 15px;
    font-weight: 600;
    color: #2c3e50;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.arrow-down {
    font-size: 14px;
    color: #777;
    transition: transform 0.25s ease;
}

.rotate {
    transform: rotate(180deg);
}

/* 信息网格 */
.card-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    font-size: 12px;
    line-height: 1.4;
    margin-top: 6px;
}

.info-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.info-item .label {
    color: #6c757d;
    font-size: 11px;
    white-space: nowrap;
}

.info-item .value {
    color: #333;
    font-weight: 500;
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 医生列表弹窗 */
.doctor-list {
    max-height: 240px;
    overflow-y: auto;
    padding: 4px 0;
}

.doctor-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: background-color 0.15s ease;
}

.doctor-item:hover {
    background-color: #f0f4ff;
}

.doctor-item:last-child {
    border-bottom: none;
}

.doctor-item .doctor-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
}

.doctor-details {
    flex: 1;
    min-width: 0;
}

.doctor-details .doctor-name {
    font-size: 14px;
    font-weight: 600;
    color: #2c3e50;
}

.doctor-meta {
    font-size: 12px;
    color: #6c757d;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 弹窗样式 */
.doctor-popover {
    border-radius: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    overflow: hidden;
}

/* 提交按钮 */
.submit-button {
    align-self: flex-end;
    height: 30px;
    padding: 0 16px;
    font-size: 13px;
    font-weight: 500;
    border-radius: 6px;
    transition: all 0.2s ease;
}

.submit-button.is-disabled {
    background: #a0cfff !important;
    border-color: #a0cfff !important;
    color: white !important;
    opacity: 0.8;
}
</style>