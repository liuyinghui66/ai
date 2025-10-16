<template>
  <div class="history-page">
    <!-- 顶部导航栏 -->
    <div class="navbar">
      <div class="back-btn" @click="goBack">
        <el-icon>
          <ArrowLeft />
        </el-icon>
      </div>
      <div class="title">历史练习</div>
      <div class="more-btn">
        <el-icon>
          <More />
        </el-icon>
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
        <div v-for="(item, index) in records" :key="index" class="record-item">
          <!-- 左侧：得分 -->
          <div class="score-section">
            <div class="score-label">得分</div>
            <div class="score-number">{{ item.score }}</div>
          </div>

          <!-- 右侧：内容 + 按钮 -->
          <div class="right-content">
            <div class="content-text">{{ item.content }}</div>
            <div class="time-info">
              <el-icon>
                <Clock />
              </el-icon>
              <span>{{ item.time }}</span>
              <!-- item.modified_time.replace('T', ' ') -->
            </div>
            <div class="action-button">
              <el-button type="primary" size="small" @click="handleRetry(item)">
                查看结果
              </el-button>
              <el-button size="small" type="danger" @click.stop="deleteRecord(item, index)" style="margin-left: 8px;">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 开始新练习按钮 -->
      <div class="start-button-wrapper">
        <el-button type="primary" size="large" class="start-button" @click="startNewExercise">
          开始新练习
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { ArrowLeft, More, Clock } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '@/stores/session';
import { ElMessageBox, ElMessage } from 'element-plus';
import { getTrainingAll, deleteTraining } from '@/api/training';


const sessionStore = useSessionStore();
const router = useRouter();

const totalExercises = computed(() => records.value.length);
const records = ref([]);
onMounted(async () => {
  try {
    // 1. 获取历史记录列表
    const response = await getTrainingAll();

    // 按时间倒序排序
    const sortedResponse = response.sort((a, b) => {
      const timeA = new Date(a.modified_time).getTime();
      const timeB = new Date(b.modified_time).getTime();
      return timeB - timeA;
    });

    const recordsWithScore = await Promise.all(
      sortedResponse.map(async (item) => {
        try {
          return {
            content: item.theme_title,
            time: item.modified_time,
            sessionId: item.session_id,
            score: item.average_score !== null
              ? item.average_score
              : '未完成'
          };
        } catch (err) {
          return {
            content: item.theme_title,
            time: item.modified_time,
            sessionId: item.session_id,
            score: 'NA'
          };
        }
      })
    );

    // 3. 更新 records
    records.value = recordsWithScore;

  } catch (error) {
    console.error('加载历史记录失败：', error);
    ElMessage.error('加载历史记录失败');
  }
});
const goBack = () => {
  window.history.back();
};

const deleteRecord = async (item) => {
  ElMessageBox.confirm('确定要删除这条历史记录吗？', '删除记录', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        await deleteTraining(item.sessionId);

        // 根据 sessionId 过滤掉该条记录
        records.value = records.value.filter(record => record.sessionId !== item.sessionId);

        ElMessage.success('删除成功');
      } catch (error) {
        console.error('删除请求失败：', error);
        ElMessage.error('删除失败，请重试');
      }
    })
    .catch(() => {
      ElMessage.info('已取消删除');
    });
};

const handleRetry = (item) => {
  const { sessionId } = item;
  if (!sessionId) {
    ElMessage.warning('会话 ID 不存在');
    return;
  }
  sessionStore.setActiveSessionId(sessionId);
  router.push('/ai-sales-assistant');
};

const startNewExercise = () => {
  sessionStore.setActiveSessionId(null);
  router.push('/scene');
};
</script>

<style scoped>
/* 全局样式 */
.history-page {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background-color: #f5f5f5;
  color: #333;
  min-height: 100vh;
}

/* 导航栏 - 固定在顶部 */
.navbar {
  height: 70px;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #4d5d8e;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid #eee;

  /* 固定定位 */
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  /* 确保在所有内容之上 */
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

/* 主体内容 */
.content {
  padding: 16px;
  background-color: white;
  overflow: hidden;

  /* 防止被顶部导航栏遮挡 */
  padding-top: 86px;
  /* 70px (navbar) + 16px (原上边距) */
}

/* 总练习次数 */
.total-exercises {
  text-align: center;
  margin-bottom: 24px;
}

.total-exercises .label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.total-exercises .count {
  font-size: 48px;
  font-weight: 700;
  color: #007aff;
  letter-spacing: 2px;
}

/* 记录列表 - 支持滚动 */
.record-list {
  overflow-y: auto;
  margin-bottom: 24px;
  border-radius: 8px;
  background: white;
  max-height: 640px;
}

/* 记录项 */
.record-item {
  background-color: #e6f7ff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  border: 1px solid #d0e5f5;
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

/* 左侧：得分区 */
.score-section {
  flex-shrink: 0;
  text-align: center;
  width: 40px;
}

.score-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.score-number {
  font-size: 12px;
  font-weight: bold;
  color: #007aff;
  background: white;
  padding: 4px 1px;
  border-radius: 8px;
  /* min-width: 30px; */
  text-align: center;
  width: 45px;
  margin-top: 10px;
}

/* 右侧内容区 */
.right-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.content-text {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  word-wrap: break-word;
}

.time-info {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.time-info .el-icon {
  font-size: 12px;
}

.action-button {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.action-button .el-button {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  background-color: #007aff;
  color: white;
  border: none;
  cursor: pointer;
}

.action-button .el-button:hover {
  background-color: #0056b3;
}

/* 开始新练习按钮 */
.start-button-wrapper {
  text-align: center;
  margin: 24px 0;
}

.start-button {
  width: 100%;
  padding: 12px 0;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  background-color: #007aff;
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.start-button:hover {
  background-color: #0056b3;
  transform: translateY(-1px);
}
</style>