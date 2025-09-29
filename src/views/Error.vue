<template>
    <div class="error-container">
        <el-button class="back-button" @click="handleBack" circle>
            <el-icon>
                <ArrowLeft />
            </el-icon>
        </el-button>
        <p class="error-text">哎呀，账号或密码输错啦~</p>
        <!-- 视频播放区域 -->
        <div class="video-container">
            <video controls autoplay loop muted>
                <source src="@/assets/error.mp4" type="video/mp4">
            </video>
        </div>
    </div>
</template>

<script setup>
import { ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { ElButton } from 'element-plus';
import 'element-plus/dist/index.css';

const router = useRouter();

// 返回登录页
const handleBack = () => {
    router.push('/login');
};
</script>

<style scoped>
.error-container {
    text-align: center;
    padding: 20px;
}

/* 返回按钮样式 */
.back-button {
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;

}

.back-button:hover {
    background-color: #66b1ff;
}

/* 错误提示文字 */
.error-text {
    font-size: 24px;
    color: #f48585;
    margin-top: 80px;
    font-weight: 500;
    text-align: center;
}

.video-container {
    margin-top: 80px;
    width: 100%;
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
}

video {
    width: 100%;
    height: auto;
    border-radius: 8px;
}
</style>