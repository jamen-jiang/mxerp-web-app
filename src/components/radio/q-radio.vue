<script lang="tsx" setup>
import { $t } from '@/locales';
import { radioProps } from './types';

defineOptions({ name: 'QRadio' });
const emits = defineEmits(['update:value']);
const props = defineProps(radioProps);
interface Radio {
  label: string;
  value: number;
}
const radios = () => {
  return [
    { label: $t('common.all'), value: 0 },
    { label: $t('common.yesOrNo.yes'), value: 1 },
    { label: $t('common.yesOrNo.no'), value: 2 },
  ] as Array<Radio>;
};
const active = computed({
  get: () => {
    return props.value == true ? 1 : props.value == false ? 2 : 0;
  },
  set: newValue => {
    emits('update:value', newValue == 1 ? true : newValue == 2 ? false : null);
  },
});
</script>

<template>
  <n-radio-group v-model:value="active">
    <n-flex>
      <n-radio v-for="radio in radios()" :key="radio.value" :value="radio.value">{{ radio.label }}</n-radio>
    </n-flex>
  </n-radio-group>
</template>

<style lang="scss" scoped></style>
