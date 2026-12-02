<script setup lang="ts">
import { useEcharts } from '@/hooks/common/echarts';
import StatisticsApi from '@/api/statistics';
import { ProductTypeEnum } from '@/enums';
import { useRouterPush } from '@/hooks/common/router';

defineOptions({
  name: 'SemiProductStockChart',
});
const { routerPush } = useRouterPush();
const initData = () => {
  let data = {
    stocks: [] as Array<Statistics.EveryDayStockResponse>,
  };
  return data;
};

const { chart, domRef, updateOptions } = useEcharts(() => ({
  title: {
    text: '半成品库存分布情况',
    top: 0,
  },
  tooltip: {
    trigger: 'item',
    formatter: '{b}:{c}({d}%)', // 显示名称、数值和百分比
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
      name: '成品库存分布情况',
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
      data: [] as Array<Statistics.EveryDayStockResponse>,
    },
  ],
}));
const state = reactive(initData());
let timer: ReturnType<typeof setInterval> | null = null;
// 获取数据的方法
const fetchData = async () => {
  await StatisticsApi.getSemiProductStock().then(res => {
    state.stocks = res.data;
    updateOptions(opts => {
      opts.series[0].data = state.stocks;
      return opts;
    });
    chart.value?.on('click', params => {
      let data = params.data as Statistics.EveryDayStockResponse;
      routerPush({
        name: 'warehouse_spu-stock',
        query: { productType: ProductTypeEnum.SemiProduct, group: data.group ?? '', warehouseId: data.warehouseId },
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
