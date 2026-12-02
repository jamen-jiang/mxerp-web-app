<script lang="tsx" setup>
import dayjs from 'dayjs';
import { qDatePickerProps } from './types';

defineOptions({ name: 'QDatePicker' });

const emits = defineEmits(['update:start', 'update:end']);
const props = defineProps(qDatePickerProps);

/** 取当天开始时刻 00:00:00 */
const getStart = (d: number | string | Date) => {
  return dayjs(d).startOf('day').toDate();
};

/** 取当天结束时刻 23:59:59.999 */
const getEnd = (d: number | string | Date) => {
  return dayjs(d).endOf('day').toDate();
};

const start = computed(() => {
  return props.start ? dayjs(props.start).toDate() : null;
});

const end = computed(() => {
  return props.end ? dayjs(props.end).toDate() : null;
});

const date = computed<[number, number] | null>({
  get: () => {
    return start.value && end.value ? ([start.value.getTime(), end.value.getTime()] as [number, number]) : null;
  },
  set: newValue => {
    emits('update:start', newValue ? getStart(newValue[0]) : null);
    emits('update:end', newValue ? getEnd(newValue[1]) : null);
  },
});
</script>

<template>
  <n-date-picker type="daterange" v-model:value="date" format="yyyy-MM-dd"></n-date-picker>
</template>
