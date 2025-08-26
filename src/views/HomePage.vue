<!-- src/App.vue -->
<template>
    <div class="app-container">

        <main class="main-content">

            <Header />
            <LoginCard />
            <BottomTab />
        </main>
    </div>
</template>

<script setup>

import BottomTab from '../components/BottomTab.vue'
import LoginCard from '../components/LoginCard.vue'
import Header from '../components/Header.vue'

</script>

<style scoped></style>