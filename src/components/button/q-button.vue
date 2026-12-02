<script lang="tsx" setup>
import { computed } from 'vue';
import { useRouteStore } from '@/store/modules/route';
import { buttonProps, QButtonType } from './types';
import { simplyOmit } from '@/utils/simplyOmit';
defineOptions({ name: 'QButton' });
const props = defineProps(buttonProps);
const { licenses } = useRouteStore();

// 权限检查函数（抽离逻辑）
const checkPermission = (required?: string | string[], userPerms?: string[]) => {
  if (!required || !userPerms) return true; // 无要求或无权限制视为通过
  const list = Array.isArray(required) ? required : [required];
  return list.every(item => userPerms.includes(item.toString()));
};

const disabled = computed(() => {
  if (props.disabled) return true;
  return !checkPermission(props.licenses, licenses);
});

// 自定义类型的颜色映射（可根据设计稿调整）
const customColorMap: Record<QButtonType, string> = {
  print: '#778ccc', // 浅紫色
  import: '#18a058', // 绿色
  export: '#ff5c34', // 橙色
  danger: '#d03050', //深红色
};

// 判断是否为自定义类型（直接比较）
const isCustomType = (type: string) => {
  return type === 'print' || type === 'import' || type === 'export' || type === 'danger';
};

// 最终颜色：用户传入的 color 优先，否则根据 type 自定义
const buttonColor = computed(() => {
  if (props.color) return props.color;
  if (isCustomType(props.type)) {
    return customColorMap[props.type as QButtonType];
  }
  return undefined;
});

// n-button 的 type：自定义类型使用 'default'（配合 color），其他保留原样
const naiveType = computed(() => {
  const t = props.type;
  if (isCustomType(t)) {
    return 'primary';
  }
  // 标准类型直接返回（primary, success, warning, error, info, default）
  return t;
});
</script>

<template>
  <n-button :type="naiveType" :color="buttonColor" :disabled="disabled" v-bind="simplyOmit(props, ['disabled', 'type', 'color'])">
    <template #icon>
      <svg-icon :icon="icon" v-if="icon" />
    </template>
    <slot />
  </n-button>
</template>

<style lang="scss" scoped></style>
