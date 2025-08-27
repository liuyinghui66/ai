<!-- src/components/Header.vue -->
<template>
  <header class="header">
    <div class="carousel-container">
      <el-carousel height="200px" :interval="5000" arrow="always">
        <el-carousel-item v-for="item in carouselImages" :key="item">
          <img :src="item.src" :alt="item.alt" class="carousel-image" />
        </el-carousel-item>
      </el-carousel>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue';

import imgA from '../assets/a.jpg';
import imgB from '../assets/b.jpg';
import imgC from '../assets/c.jpg';

// 定义轮播图的数据
const carouselImages = ref([
  { src: imgA, alt: '轮播图1' },
  { src: imgB, alt: '轮播图2' },
  { src: imgC, alt: '轮播图3' }
]);
</script>

<style scoped>
.header {
  background: linear-gradient(135deg, #a274cf 0%, #95a7f7 100%);
  color: white;
  padding: 5px;
  margin: 0 20px 5px; /* 添加左右边距 */
  text-align: center;
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;
  border-top-right-radius: 20px;
  border-top-left-radius: 20px;
}

.carousel-container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .header {
    margin: 0 15px 5px; /* 调整移动端边距 */
  }
}
</style>
