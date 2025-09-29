<template>
    <h3 class="section-title" style="margin-left: 15px;">本周任务</h3>
    <div class="this-week-tasks">
        <div class="empty-card">
            还没有任何待办事项哦
        </div>
    </div>
</template>

<script setup>

</script>

<style scoped>
.this-week-tasks {
    background-color: #fff;
    border-radius: 8px;
    padding: 16px;
    margin: 10px ;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.section-title {
    font-size: 16px;
    margin-bottom: 12px;
}

.empty-card {
    display: flex;
    justify-content: center; /* 水平居中 */
    align-items: center; /* 垂直居中 */
    height: 100px; /* 设置高度以便居中 */
    color: rgba(102, 102, 102, 0.7); /* 淡化颜色 */
    font-size: 12px; /* 字体大小 */
    text-align: center; /* 文本居中 */
}
</style>