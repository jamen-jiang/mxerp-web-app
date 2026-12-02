<script lang="tsx" setup>
import dayjs from 'dayjs';
import { singleDatePicker } from './types';
defineOptions({ name: 'QSingleDatePicker' });
const emits = defineEmits(['update:date']);
const props = defineProps(singleDatePicker);
const getBJTime = (d: number) => {
  return new Date(dayjs(d).format('YYYY-MM-DD 08:00'));
};

const date = computed({
  get: () => {
    return props.date ? new Date(props.date).getTime() : null;
  },
  set: newValue => {
    emits('update:date', newValue ? getBJTime(newValue) : undefined);
  },
});

onMounted(() => {});
</script>

<template>
  <n-date-picker type="date" v-model:value="date" format="yyyy-MM-dd"></n-date-picker>
</template>

<style lang="scss" scoped></style>
