<template>
  <header class="sales-header">
    <div class="header-title">销售助手</div>
    <div class="user-avatar">
      <el-avatar :size="30" class="avatar-placeholder">
        <el-icon :size="20">
          <User />
        </el-icon>
      </el-avatar>
    </div>
  </header>
</template>

<script setup>
import { User } from '@element-plus/icons-vue'
</script>

<style scoped>
.sales-header {
  background: #4d5d8e;
  color: #fff;
  padding: 32px;
  position: fixed; /* 设置为固定定位 */
  top: 0; /* 固定在顶部 */
  left: 0; /* 左侧对齐 */
  right: 0; /* 右侧对齐 */
  z-index: 1000; /* 确保在其他元素之上 */
   display: flex; /* 使用flex布局 */
  justify-content: center; /* 水平居中 */
  align-items: center; /* 垂直居中（如果需要的话） */
  width: 100%;

}

.header-title {
  font-size: 14px;
}

.user-avatar {
  position: absolute; /* 绝对定位 */
  right: 20px; /* 距离右侧的距离 */
  top: 50%; /* 垂直居中 */
  transform: translateY(-50%); /* 向上移动一半高度以实现垂直居中 */
}

.avatar-placeholder {
  color: white;
}

@media (max-width: 480px) {
  .header-title {
    font-size: 14px;
    margin-top: 10px;
  }
  .user-avatar {
    right: 10px; /* 在小屏幕上调整位置 */
    bottom: 30px;
  }
}
</style>