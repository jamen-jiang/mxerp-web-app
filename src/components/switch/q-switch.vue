<script lang="tsx" setup>
import { $t } from '@/locales';
import { switchProps } from './types';
defineOptions({ name: 'QButton' });
const props = defineProps(switchProps);
const slots: any = useSlots();
</script>

<template>
  <n-switch v-bind="props">
    <template #checked>
      <slot name="checked" v-if="slots.checked" />
      <template v-else>{{ $t('common.yesOrNo.yes') }}</template>
    </template>
    <template #unchecked>
      <slot name="unchecked" v-if="slots.unchecked" />
      <template v-else>{{ $t('common.yesOrNo.no') }}</template>
    </template>
  </n-switch>
</template>

<style lang="scss" scoped></style>
