<script lang="tsx" setup>
import { tagsInjectionKey, tagsProps } from './types';
const slots: any = useSlots();
defineOptions({ name: 'QTags' });
const emits = defineEmits(['update:value']);
const props = defineProps(tagsProps);
const value = computed(() => {
  return props.value;
});
const activateTag = (tag?: string | number | null) => {
  emits('update:value', tag);
};
provide(tagsInjectionKey, { valueRef: value, activateTag });
</script>

<template>
  <n-space v-if="slots.default">
    <slot />
  </n-space>
</template>

<style lang="scss" scoped></style>
