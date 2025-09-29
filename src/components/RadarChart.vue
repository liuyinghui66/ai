<template>
  <div class="radar-chart-container">
    <!-- 平均分区域 -->
    <div class="average-score-box">
      <div class="average-score">平均分 {{ averageScore }} 分</div>
    </div>
    <!-- 雷达图与维度列表容器 -->
    <div class="chart-and-list">
      <div ref="radarChartRef" class="radar-chart"></div>
      <!-- 维度列表（图标 + 名称） -->
      <div class="dimension-indicators">
        <div
          v-for="(item, index) in dimensionData"
          :key="index"
          class="dimension-indicator-item"
        >
          <el-icon :size="16" color="#AEDBFF">
            <Tickets />
          </el-icon>
          {{ item.name }}
        </div>
      </div>
    </div>
    <!-- 维度评分与建议列表 -->
    <div class="dimension-list">
      <div
        v-for="(item, index) in dimensionData"
        :key="index"
        class="dimension-item"
      >
        <div class="dimension-title">
          {{ item.name }}
          <div class="dimension-score">
            {{ item.score }}分
            <el-icon
              :class="{
                'star-up-icon': true,
                'blue-background': item.score > 6,
                'red-background': item.score <= 6,
              }"
              :size="14"
              color="#fff"
            >
              <Star />
            </el-icon>
          </div>
        </div>
        <div class="dimension-suggestion">{{ item.suggestion || '无建议' }}</div>
      </div>
    </div>
  </div>
</template>
 
<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { Tickets, Star } from '@element-plus/icons-vue';
import { styleType } from 'element-plus/es/components/table-v2/src/common.mjs';
 
const props = defineProps({
  dimensionData: {
    type: Array,
    required: true,
  },
  averageScore: {
    type: Number,
    required: true,
  },
});
 
const radarChartRef = ref(null);
let myChart = null;
 
const initChart = () => {
  if (radarChartRef.value && !myChart) {
    myChart = echarts.init(radarChartRef.value);
    setChartOptions();
  }
};
 
const setChartOptions = () => {
  const option = {
    radar: {
      // 指标（维度）
      indicator: props.dimensionData.map((item) => ({
        name: item.name,
        max: 10,
        // 设置标签样式，防止截断
        nameGap: 24, // 增加名字与轴的距离
        nameTextStyle: {
          fontSize: 12,
          fontWeight: 'normal',
          color: '#333',
          align: 'center', // 居中对齐
          width: 60, // 限制宽度，强制换行
          overflow: 'break', // 允许换行
          lineHeight: 16,
        },
      })),
      center: ['50%', '50%'],
      radius: '60%',
      splitArea: { show: false }, // 可选：去掉网格填充
      axisLine: {
        lineStyle: {
          color: '#ccc',
        },
      },
      splitLine: {
        lineStyle: {
          color: '#eee',
        },
      },
    },
    series: [
      {
        type: 'radar',
        data: [{ value: props.dimensionData.map((item) => item.score), name: '得分' }],
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#AEDBFF' },
            { offset: 1, color: '#AEDBFF' },
          ]),
        },
        lineStyle: {
          color: '#AEDBFF',
          width: 2,
        },
        symbol: 'circle',
        symbolSize: 8,
        label: {
          show: true,
          color: '#fff',
          formatter: '{c}',
        },
        itemStyle: {
          color: '#AEDBFF',
        },
      },
    ],
  };
  myChart.setOption(option);
};
 
onMounted(() => {
  initChart();
  window.addEventListener('resize', () => myChart && myChart.resize());
});
 
watch(() => props.dimensionData, () => {
  if (myChart) setChartOptions();
}, { deep: true });
 
onUnmounted(() => {
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
});
</script>
 <style scoped>
/* 整体容器 */
.radar-chart-container {
  width: 100%;
  margin: auto;
}
/* 平均分外框（灰色圆形） */
.average-score-box {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 10px;
}
.average-score {
  font-size: 16px;
  font-weight: bold;
  background-color: #eee;
  padding: 8px 16px;
  border-radius: 50px;
}
/* 雷达图与维度指示器容器 */
.chart-and-list {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;
}
.radar-chart {
  width: 60%;
  height: 300px;
  max-width: 400px;
  margin-left: 1%;
}
/* 雷达图右侧：图标 + 名称 列表 */
.dimension-indicators {
  width: 30%;
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-top: 30%;
  padding-left: 10%;
}
.dimension-indicator-item {
  display: flex;
  align-items: center;
}
.dimension-indicator-item .el-icon {
  margin-right: 4px;
}
/* 维度评分与建议列表 */
.dimension-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 10px;
}
.dimension-item {
  flex: 0 0 calc(40% - 8px);
  margin: 5px;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 5px;
  font-size: 14px;
  background-color: #f9f9f9;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.dimension-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dimension-title .el-icon {
  margin-right: 4px;
}
.dimension-score {
  font-size: 14px;
  color: #737373;
}
.star-up-icon {
  border-radius: 50%;
  padding: 4px;
  margin-left: 1px;
}
.blue-background {
  background-color: #AEDBFF;
}
.red-background {
  background-color: #ff4d4f;
}
.dimension-suggestion {
  color: #666;
  margin-top: 5px;
}
/* 移动端适配 */
@media (max-width: 480px) {
  .average-score {
    font-size: 14px;
  }
  .dimension-item {
    font-size: 12px;
  }
  .dimension-score {
    font-size: 12px;
  }
  .star-up-icon {
    padding: 2px;
  }
  .chart-and-list {
    flex-direction: column;
  }
  .radar-chart,
  .dimension-indicators {
    width: 100%;
  }
  .dimension-indicators {
    padding-left: 0;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 10px;
  }
}
</style>
 