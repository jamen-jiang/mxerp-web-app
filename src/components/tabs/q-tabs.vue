<script lang="tsx" setup>
import { tabsProps } from './types';
import { $t } from '@/locales';
defineOptions({ name: 'QTabs' });
const props = defineProps(tabsProps);
</script>

<template>
  <n-tabs v-bind="props">
    <n-tab v-if="hasDefault" :tab="$t('common.all')" :name="isNumber ? 0 : ''"></n-tab>
    <slot />
  </n-tabs>
</template>

<style lang="scss" scoped></style>
