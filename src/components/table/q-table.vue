<script lang="tsx" setup>
import { Comment } from 'vue';
import { Columns, tableProps } from './types';
import { toTree } from '@/utils/array';
import { simplyOmit } from '@/utils/simplyOmit';
import { $t } from '@/locales';
const props = defineProps(tableProps);
const slots: any = useSlots();
const columns = computed<Columns<any>>(() => {
  return props.columns?.filter(x => (x.vif ? (x.vif instanceof Function ? x.vif() : x.vif) : true)) ?? [];
});
const width = computed(() => {
  return columns.value.map(x => x.width ?? 0).reduce((a, b) => Number(a) + Number(b), 0) ?? 0 + 10;
});
const buttonsKey = computed(() => (slots.buttons?.() ?? []).map((vnode: any) => (vnode.type === Comment ? '0' : '1')).join(''));
</script>
<template>
  <n-flex vertical :wrap="false" :size="10" style="height: 100%; overflow: hidden">
    <q-search-form v-if="searchFormProps" v-bind="searchFormProps" />
    <n-flex justify="space-between">
      <n-space v-if="slots.buttons" :key="buttonsKey">
        <slot name="buttons"></slot>
      </n-space>
      <n-space>
        <!-- <q-button size="small" icon="fluent:settings-32-regular">列设置</q-button> -->
      </n-space>
    </n-flex>
    <NDataTable
      v-if="props.data && props.data.length > 0"
      :scroll-x="width"
      :min-row-height="38"
      :data="props.tree ? toTree(props.data as any[]) : data"
      :columns="columns"
      :style="{ height: typeof height == 'string' ? height : height + 'px' }"
      :virtualScroll="flexHeight ? virtualScroll : false"
      v-bind="simplyOmit(props, ['data', 'columns', 'pagination', 'minRowHeight', 'scrollX', 'virtualScroll'])"
    />
    <NDataTable
      v-else
      :scroll-x="width"
      :min-row-height="38"
      :data="props.tree ? toTree(props.data as any[]) : data"
      :columns="columns"
      :style="{ height: typeof height == 'string' ? height : height + 'px' }"
      :virtualScroll="flexHeight ? virtualScroll : false"
      v-bind="simplyOmit(props, ['data', 'columns', 'pagination', 'minRowHeight', 'scrollX', 'virtualScroll'])"
    />
    <n-pagination v-if="pagination" v-bind="pagination">
      <template #suffix="{ itemCount }">{{ $t('datatable.itemCount', { total: itemCount }) }}</template>
    </n-pagination>
  </n-flex>
</template>
<style lang="scss" scoped>
.n-table {
  flex: 1;
}
</style>
