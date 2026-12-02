<script setup lang="ts">
import { useEcharts } from '@/hooks/common/echarts';
import StatisticsApi from '@/api/statistics';
import { useRouterPush } from '@/hooks/common/router';
import { endOfDay, startOfDay } from '@/utils/date';

defineOptions({
  name: 'RetailOrderCountChart',
});
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    orders: [] as Array<Statistics.EveryDayOrderQtyResponse>,
  };
  return data;
};

const { chart, domRef, updateOptions } = useEcharts(() => ({
  title: {
    text: '散镜订单来单量',
    top: 0,
  },
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)', // 显示名称、数值和百分比
  },
  legend: {
    bottom: '1%',
    left: 'center',
    itemStyle: {
      borderWidth: 0,
    },
  },
  series: [
    {
      //color: ['#5da8ff', '#8e9dff', '#fedc69', '#26deca'],
      name: '散镜订单来单量',
      type: 'pie',
      radius: '70%',
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2,
      },
      label: {
        show: true,
        position: 'inner', // 将标签位置设为内部
        formatter: '{d}%', // 格式化标签内容
      },
      // emphasis: {
      //   label: {
      //     show: false,
      //     fontSize: '12',
      //   },
      // },
      labelLine: {
        show: false,
      },
      data: [] as Array<Statistics.EveryDayOrderQtyResponse>,
    },
  ],
}));

const state = reactive(initData());
let timer: ReturnType<typeof setInterval> | null = null;
// 获取数据的方法
const fetchData = async () => {
  await StatisticsApi.getRetailOrderEveryDayQty().then(res => {
    state.orders = res.data;
    updateOptions(opts => {
      opts.series[0].data = state.orders;
      return opts;
    });
    chart.value?.on('click', params => {
      let data = params.data as Statistics.EveryDayOrderQtyResponse;
      routerPush({
        name: 'sales_retail-order',
        query: { group: data.group ?? '', companyId: data.companyId, createdOnStart: startOfDay().toISOString(), createdOnEnd: endOfDay().toISOString() },
      });
    });
  });
};
onMounted(async () => {
  await fetchData(); // 立即获取一次
  // 每 10 分钟刷新一次
  timer = setInterval(fetchData, 10 * 60 * 1000);
});
onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
});
</script>

<template>
  <NCard :bordered="false" hoverable class="card-wrapper">
    <div ref="domRef" class="h-250px overflow-hidden"></div>
  </NCard>
</template>

<style scoped></style>
