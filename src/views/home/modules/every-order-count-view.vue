<script setup lang="ts">
import { $t } from '@/locales';
import StatisticsApi from '@/api/statistics';

defineOptions({
  name: 'CardData',
});

const initData = () => {
  let data = {
    everyOrderCounts: {} as Array<Statistics.EveryOrderCountResponse>,
  };
  return data;
};
const state = reactive(initData());
let timer: ReturnType<typeof setInterval> | null = null;
// 获取数据的方法
const fetchData = async () => {
  await StatisticsApi.getEveryOrderCount().then(res => {
    state.everyOrderCounts = res.data;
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
  <NGrid cols="s:2 m:3 l:5" responsive="screen" :x-gap="16" :y-gap="16">
    <NGi v-for="item in state.everyOrderCounts" :key="item.type">
      <n-card
        :title="$t(`SerialNumberTypeEnum.${item.type}`)"
        size="small"
        :segmented="{
          content: true,
        }"
        hoverable
      >
        <div class="py-2 px-4 flex justify-between items-center">
          <CountTo :start-value="0" :end-value="item.todayCount" class="text-25px dark:text-dark" />
        </div>
        <div class="flex justify-between text-14px">
          <span>总来单量</span>
          <CountTo :start-value="0" :end-value="item.totalCount" />
        </div>
        <template #header-extra>
          <NTag type="success">今天</NTag>
        </template>
      </n-card>
    </NGi>
  </NGrid>
  <!-- </NCard> -->
</template>

<style scoped></style>
