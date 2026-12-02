<script setup lang="ts">
// import { computed } from 'vue';
// import { useAppStore } from '@/store/modules/app';
import HeaderBanner from './modules/header-banner.vue';
import EveryOrderCountView from './modules/every-order-count-view.vue';
import BulkOrderCountChart from './modules/bulk-order-count-chart.vue';
import RetailOrderCountChart from './modules/retail-order-count-chart.vue';
import EndProductStockChart from './modules/end-product-stock-chart.vue';
import SemiProductStockChart from './modules/semi-product-stock-chart.vue';
// import LineChart from './modules/line-chart.vue';
// import PieChart from './modules/pie-chart.vue';
// import ProjectNews from './modules/project-news.vue';
// import CreativityBanner from './modules/creativity-banner.vue';

// const appStore = useAppStore();

// const gap = computed(() => (appStore.isMobile ? 0 : 16));
</script>

<template>
  <n-flex vertical :size="16">
    <HeaderBanner />
    <!-- <EveryOrderCountView /> -->
    <n-grid :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
      <n-gi span="24 s:24 m:12">
        <EndProductStockChart></EndProductStockChart>
      </n-gi>
      <n-gi span="24 s:24 m:12">
        <SemiProductStockChart></SemiProductStockChart>
      </n-gi>
    </n-grid>
    <n-grid :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
      <n-gi span="24 s:24 m:12">
        <BulkOrderCountChart></BulkOrderCountChart>
      </n-gi>
      <n-gi span="24 s:24 m:12">
        <RetailOrderCountChart></RetailOrderCountChart>
      </n-gi>
    </n-grid>

    <!-- <HeaderBanner />

    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:24 m:14">
        <NCard :bordered="false" class="card-wrapper">
          <LineChart />
        </NCard>
      </NGi>
      <NGi span="24 s:24 m:10">
        <NCard :bordered="false" class="card-wrapper">
          <PieChart />
        </NCard>
      </NGi>
    </NGrid>
    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:24 m:14">
        <ProjectNews />
      </NGi>
      <NGi span="24 s:24 m:10">
        <CreativityBanner />
      </NGi>
    </NGrid> -->
  </n-flex>
</template>

<style scoped></style>
