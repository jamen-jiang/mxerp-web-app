<script lang="tsx" setup>
import { tagProps } from './types';
import { tagsInjectionKey } from '../tags/types';
import { simplyOmit } from '@/utils/simplyOmit';
defineOptions({ name: 'QTag' });
const props = defineProps(tagProps);
const { valueRef, activateTag } = inject(tagsInjectionKey)!;
const tagClick = (name?: string | number) => {
  activateTag(name);
};
</script>

<template>
  <n-tag size="large" :checked="name == valueRef" checkable @click="tagClick(name)" v-bind="simplyOmit(props)">
    {{ tag }}
  </n-tag>
</template>

<style lang="scss" scoped>
.n-tag {
  padding-left: 15px;
  padding-right: 15px;
  // padding-top: 15px;
  // padding-bottom: 15px;
}
</style>
