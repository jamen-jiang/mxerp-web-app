<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '@/store/modules/app';
import { useAuthStore } from '@/store/modules/auth';
import { $t } from '@/locales';

defineOptions({
  name: 'HeaderBanner',
});

const appStore = useAppStore();
const authStore = useAuthStore();

const gap = computed(() => (appStore.isMobile ? 0 : 16));

interface StatisticData {
  id: number;
  label: string;
  value: string;
}

const statisticData = computed<StatisticData[]>(() => [
  {
    id: 0,
    label: $t('page.home.projectCount'),
    value: '25',
  },
  {
    id: 1,
    label: $t('page.home.todo'),
    value: '4/16',
  },
  {
    id: 2,
    label: $t('page.home.message'),
    value: '12',
  },
]);
</script>

<template>
  <NCard :bordered="false" class="card-wrapper">
    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:24 m:18" class="flex-y-center">
        <h3 class="text-18px font-semibold">欢迎进入MX 系统，愿与您携手共进，共创辉煌</h3>
      </NGi>
      <!-- <NGi span="24 s:24 m:6">
        <NSpace :size="24" justify="end">
          <NStatistic v-for="item in statisticData" :key="item.id" class="whitespace-nowrap" v-bind="item" />
        </NSpace>
      </NGi> -->
    </NGrid>
  </NCard>
</template>

<style scoped></style>
