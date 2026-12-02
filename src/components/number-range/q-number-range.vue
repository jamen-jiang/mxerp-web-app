<script setup lang="tsx">
import { qNumberRangeProps } from './types';
const props = defineProps(qNumberRangeProps);
const emits = defineEmits(['update:start', 'update:end']);

const start = computed<number | null>({
  get: () => {
    return props.start ?? null;
  },
  set: newValue => {
    emits('update:start', newValue ? newValue : null);
  },
});
const end = computed<number | null>({
  get: () => {
    return props.end ?? null;
  },
  set: newValue => {
    emits('update:end', newValue ? newValue : null);
  },
});
</script>
<template>
  <n-space :wrap-item="false" :wrap="false" align="center" style="width: 100%">
    <n-input-number v-model:value="start" :show-button="false"></n-input-number>
    <SvgIcon icon="fluent:arrow-right-48-regular" style="width: 30px"></SvgIcon>
    <n-input-number v-model:value="end" :show-button="false"></n-input-number>
  </n-space>
</template>
