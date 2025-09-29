<template>
    <div class="doctor-selector">

        <!-- 主卡片：点击展开选择 -->
        <div class="doctor-card-input" @click="openPopover">
            <!-- 头像区域 -->
            <div class="doctor-avatar-wrapper">
                <img
                    v-if="selectedDoctor"
                    :src="image"
                    alt="头像"
                    class="doctor-avatar"
                    @error="onAvatarError"
                />
                <div v-else class="avatar-placeholder">+</div>
            </div>

            <!-- 文字 + 下拉箭头 -->
            <div class="card-header">
                <span class="doctor-name">{{ selectedDoctor?.name || '请选择医生' }}</span>
                <el-icon class="arrow-down">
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
                    <span class="label">医生职级</span>
                    <span class="value">{{ selectedDoctor?.department || '—' }}</span>
                </div>
                <div class="info-item">
                    <span class="label">医生风格</span>
                    <span class="value">{{ selectedDoctor?.style || '—' }}</span>
                </div>
            </div>
        </div>

        <!-- 弹窗：医生列表 -->
        <el-popover ref="popoverRef" v-model:visible="popoverVisible" placement="bottom-start" :width="400"
            popper-class="doctor-popover" :teleported="false">
            <div class="doctor-list">
                <div v-for="doctor in doctors" :key="doctor.id" class="doctor-item" @click="selectDoctor(doctor)">
                    <img
                        :src="image"
                        alt="头像"
                        class="doctor-avatar"
                        @error="onAvatarError"
                    />
                    <div class="doctor-name">{{ doctor.name }}</div>
                </div>
            </div>
        </el-popover>

        <!-- 提交按钮 -->
        <el-button type="primary" @click="submit" :disabled="submitted" class="submit-button">
            {{ submitted ? '已提交' : '提交选择' }}
        </el-button>
    </div>
</template>

<script setup>
import { ref ,nextTick } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';
 import image from '../assets/image.png'
// 接收 props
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

// 发送事件
const emit = defineEmits(['select']);

// 响应式数据
const popoverVisible = ref(false);
const selectedDoctor = ref(null);
const popoverRef = ref(null);

// 图片加载失败处理
const onAvatarError = (event) => {
    event.target.src = '/ai.jpg';
};

// 打开弹窗
const openPopover = () => {
    popoverVisible.value = true;
};

// 选择医生
const selectDoctor = (doctor) => {
    selectedDoctor.value = doctor;
    // 延迟关闭，确保状态已应用
    nextTick(() => {
        popoverVisible.value = false;
    });
};

const submitted = ref(false);
// 提交
const submit = () => {
    if (!selectedDoctor.value) return;
    emit('select', selectedDoctor.value);
    submitted.value = true;
};
</script>

<style scoped>
.doctor-selector {
    padding: 16px;
    background: #f8f9ff;
    border-radius: 12px;
    border: 1px solid #e0e3ef;
    font-family: 'Microsoft YaHei', sans-serif;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
}

.submit-button {
    margin-top: 2px;
    margin-left: auto;
    display: block;
    height: 24px;
    padding: 0 8px;
    font-size: 11px;
    border-radius: 4px;
}

.selector-title {
    font-size: 14px;
    color: #333;
    margin-bottom: 12px;
    font-weight: 500;
}

/* 主卡片 */
.doctor-card-input {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    background: white;
    border: 1px dashed #c0c4cc;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    min-height: 100px;
    position: relative;
}

.doctor-card-input:hover {
    border-color: #0a74da;
    background: #f8faff;
}

/* 头像 */
.doctor-avatar-wrapper {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    overflow: hidden;
    border: 1px solid #ddd;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0f0f0;
}

.doctor-avatar {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.avatar-placeholder {
    font-size: 16px;
    color: #999;
    font-weight: bold;
}

/* 标题区域 */
.card-header {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #333;
    font-weight: 500;
}

.arrow-down {
    font-size: 12px;
    color: #999;
    transition: transform 0.2s ease;
}

.doctor-card-input:hover .arrow-down {
    transform: rotate(180deg);
}

/* 信息网格 */
.card-info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    font-size: 12px;
    color: #666;
    margin-top: 8px;
}

.info-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.label {
    color: #999;
    font-size: 10px;
}

.value {
    color: #333;
    font-weight: 500;
    font-size: 10px;
}

/* 弹窗内医生列表 */
.doctor-list {
    max-height: 200px;
    overflow-y: auto;
    padding: 8px 0;
}

.doctor-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: background 0.15s ease;
}

.doctor-item:hover {
    background: #f0f4ff;
}

.doctor-item:last-child {
    border-bottom: none;
}

.doctor-item .doctor-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
}

/* 弹窗样式 */
.doctor-popover {
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    background: white;
}
</style>