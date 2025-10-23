<template>
  <div class="history-page">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="back-btn" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
      </div>
      <div class="title">历史练习</div>
      <div class="more-btn">
        <el-icon><More /></el-icon>
      </div>
    </div>

    <!-- 主体内容 -->
    <div class="content">
      <!-- 总练习次数 -->
      <div class="total-exercises">
        <div class="label">总共练习次数</div>
        <div class="count">{{ totalExercises }}</div>
      </div>

      <!-- 历史记录列表 -->
      <div class="record-list">
        <div v-for="(item, index) in records" :key="item.sessionId || index" class="record-item">
          <!-- 左侧：得分 -->
          <div class="score-section">
            <div class="score-label">得分</div>
            <div :class="['score-number', { 'uncompleted': item.score === '未完成' }]">
              {{ item.score }}
            </div>
          </div>

          <!-- 右侧：内容 + 按钮 -->
          <div class="right-content">
            <div class="content-text">{{ item.content }}</div>
            <div class="time-info">
              <el-icon><Clock /></el-icon>
              <span>{{ item.time }}</span>
            </div>
            <div class="action-button">
              <el-button type="primary" size="small" @click="handleRetry(item)">查看结果</el-button>
              <el-button
                size="small"
                type="danger"
                @click.stop="deleteRecord(item)"
                style="margin-left: 8px"
              >
                删除
              </el-button>
            </div>
          </div>
        </div>

        <!-- 懒加载提示 -->
        <div v-if="loadingMore" class="loading-tips">加载中...</div>
        <div v-else-if="!hasMore" class="loading-tips">---我是有底线的---</div>
      </div>

      <!-- sentinel 占位元素 -->
      <div ref="sentinel" class="sentinel"></div>
    </div>

    <!-- 开始新练习按钮 - 固定在底部 -->
    <div class="start-button-wrapper">
      <el-button type="primary" size="large" class="start-button" @click="startNewExercise">
        开始新练习
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { ArrowLeft, More, Clock } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '@/stores/session';
import { ElMessageBox, ElMessage } from 'element-plus';
import { getTrainingAll, deleteTraining } from '@/api/training';

const sessionStore = useSessionStore();
const router = useRouter();

// 分页状态
const page = ref(1);
const pageSize = ref(6);
const records = ref([]);
const loadingMore = ref(false);
const hasMore = ref(true);
const sentinel = ref(null);
const observer = ref(null);
const totalExercises = ref(0);

// 格式化单条记录
const formatRecord = (item) => ({
  content: item.theme_title,
  time: item.modified_time,
  sessionId: item.session_id,
  score: item.average_score !== null ? item.average_score : '未完成',
});

// 获取历史记录（分页）
const fetchRecords = async (pageNum, append = false) => {
  if (loadingMore.value || !hasMore.value) return;
  loadingMore.value = true;
  const userId = localStorage.getItem('userId')
          if (!userId) {
              throw new Error('用户ID未找到')
          }

  try {
    const result = await getTrainingAll({
      page: pageNum,
      pageSize: pageSize.value,
      modified_by: userId
    });

    const { list, total } = result; // 解构 total

    if (pageNum === 1) {
      totalExercises.value = total;
    }

    // 判断是否还有更多
    const hasMoreData = list.length === pageSize.value;

    // 格式化并排序
    const newRecords = list.map(formatRecord);
    newRecords.sort((a, b) => new Date(b.time) - new Date(a.time));

    // 追加或替换
    if (append) {
      records.value.push(...newRecords);
    } else {
      records.value = newRecords;
    }

    hasMore.value = hasMoreData;
    page.value = pageNum;
  } catch (error) {
    console.error('加载历史记录失败：', error);
    ElMessage.error('加载失败');
    if (records.value.length === 0) {
      totalExercises.value = 0; // 防止无数据时总数未初始化
    }
    hasMore.value = false;
  } finally {
    loadingMore.value = false;
  }
};

// 初始化：加载第一页
onMounted(async () => {
  await fetchRecords(1, false);

  // 设置 IntersectionObserver
  observer.value = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore.value) {
        fetchRecords(page.value + 1, true);
      }
    },
    { threshold: 0.2 }
  );

  if (sentinel.value) {
    observer.value.observe(sentinel.value);
  }
});

// 组件销毁时清理 observer
onUnmounted(() => {
  if (observer.value) {
    observer.value.disconnect();
  }
});

// 删除记录
const deleteRecord = async (item) => {
  ElMessageBox.confirm('确定要删除这条历史记录吗？', '删除记录', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        await deleteTraining(item.sessionId);
        records.value = records.value.filter((r) => r.sessionId !== item.sessionId);
        ElMessage.success('删除成功');
      } catch (error) {
        console.error('删除失败：', error);
        ElMessage.error('删除失败，请重试');
      }
    })
    .catch(() => {
      ElMessage.info('已取消删除');
    });
};

// 查看结果
// 查看结果
const handleRetry = (item) => {
  const { sessionId } = item;
  if (!sessionId) {
    ElMessage.warning('会话 ID 不存在');
    return;
  }
  // 存储 sessionId 到 localStorage
  localStorage.setItem('currentSessionId', sessionId);
  sessionStore.setActiveSessionId(sessionId);
  router.push('/ai-sales-assistant');
};

// 开始新练习
const startNewExercise = () => {
  localStorage.removeItem('currentSessionId');
  sessionStore.setActiveSessionId(null);
  router.push('/scene');
};

// 返回
const goBack = () => {
  window.history.back();
};
</script>

<style scoped>
/* === 保持原有所有样式不变 === */
.history-page {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background-color: #f5f7fa;
  color: #333;
  min-height: 100vh;
  position: relative;
}

.navbar {
  height: 70px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #2d4a8b;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid #eee;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
}

.navbar .back-btn,
.navbar .more-btn {
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  cursor: pointer;
}

.navbar .title {
  font-size: 16px;
  color: white;
}

.content {
  padding: 16px;
  background-color: #ffffff;
  overflow: hidden;
  padding-top: 86px;
  padding-bottom: 80px;
}

.total-exercises {
  text-align: center;
  margin-bottom: 24px;
}

.total-exercises .label {
  font-size: 14px;
  color: #666666;
  margin-bottom: 4px;
}

.total-exercises .count {
  font-size: 48px;
  font-weight: 700;
  color: #0066cc;
  letter-spacing: 2px;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  display: flex;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.score-section {
  width: 80px;
  background: #ecf5ff;
  color: #409eff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
}

.score-section .score-label {
  font-size: 12px;
}

.score-section .score-number {
  font-size: 18px;
  font-weight: bold;
}

.score-section .uncompleted {
  color: #999;
  font-size: 14px;
}

.right-content {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
}

.content-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.time-info {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.time-info .el-icon {
  margin-right: 4px;
}

.action-button {
  display: flex;
  justify-content: flex-end;
}

.start-button-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 12px 0px;
  background-color: #ffffff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1001;
  display: flex;
  justify-content: center;
}

.start-button {
  width: 100%;
  max-width: 400px;
  padding: 12px 0;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  background-color: #0055aa;
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.start-button:hover {
  background-color: #2d4a8b;
  transform: translateY(-1px);
}

/* 新增：加载提示和 sentinel */
.loading-tips {
  text-align: center;
  padding: 16px;
  color: #999;
  font-size: 14px;
}

.sentinel {
  height: 20px;
  width: 100%;
}
</style>