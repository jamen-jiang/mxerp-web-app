<script lang="tsx" setup>
import { simplyOmit } from '@/utils/simplyOmit';
import { selectProps } from './types';
import { debounce } from 'lodash-es';

defineOptions({ name: 'QSelect' });
const props = defineProps(selectProps);
const isScroll = computed(() => !!props.onScroll);
const scroll = (e: Event) => {
  const { currentTarget } = e;
  if (!(currentTarget instanceof HTMLElement)) return;
  const { scrollTop, offsetHeight, scrollHeight } = currentTarget;
  // 触底阈值 2px，触发 onScroll
  if (scrollTop + offsetHeight + 2 >= scrollHeight) {
    props.onScroll?.();
  }
};
// 防抖搜索函数，延迟可从 props 传入，默认 500ms
const debounceDelay = 500;
//const hasSearched = ref(false); // 是否进行过非空搜索

const debouncedSearch = debounce((str: string) => {
  props.onSearch?.(str);
  if (str) {
    //hasSearched.value = true; // 只有非空搜索才标记已搜索
  }
}, debounceDelay);

const search = async (str: string) => {
  debouncedSearch(str);
};

const focus = () => {
  if (props.options.length === 0) {
    //hasSearched.value = false; // 重置标记，避免下次重复刷新
    search('');
  }
};
const blur = () => {
  // if (props.options.length === 0) {
  //   search('');
  // }
  //hasSearched.value = false; // 关闭下拉时重置，下次聚焦会再次刷新
};
onUnmounted(() => {
  debouncedSearch.cancel();
});
</script>

<template>
  <n-select
    :reset-menu-on-options-change="isScroll ? false : true"
    :remote="isScroll"
    @scroll="scroll"
    @search="search"
    @click="focus"
    @blur="blur"
    v-bind="simplyOmit(props, ['resetMenuOnOptionsChange', 'remote', 'onScroll', 'onSearch'])"
  />
</template>

<style lang="scss" scoped></style>
