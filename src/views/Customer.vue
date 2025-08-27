<template>
    <div class="app-container">
        <Header />
        <UnderDevelopment />
        <BottomTab />

    </div>


</template>

<script setup>
import BottomTab from '../components/BottomTab.vue'
import UnderDevelopment from '../components/UnderDevelopment.vue'
import Header from '../components/Header.vue'
</script>

<style scoped>
.app-container {
    margin: 0;
    padding: 0;
    min-height: 100vh;
    max-width: 800px;
    background: linear-gradient(45deg, #f0f5ff 0%, #e6f7ff 100%);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    color: #333;
    position: relative;
    overflow-x: hidden;
}
</style>