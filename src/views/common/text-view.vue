<script lang="tsx" setup>
import { $t } from '@/locales';

defineOptions({ name: 'TextView' });
const initData = () => {
  let data = {
    modal: {
      title: $t('common.show'),
      show: false,
      width: 800,
      height: 600,
    },
    json: '',
    isJson: true,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = (context: string, title?: string) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = title ?? $t('common.show');
  // 1、JSON.parse：把JSON字符串转换为JSON对象
  // 2、JSON.stringify：把JSON对象 转换为 有缩进的 JSON字符串格式
  try {
    state.json = JSON.stringify(JSON.parse(context), null, '\t');
    state.isJson = true;
  } catch (e) {
    state.json = context;
    state.isJson = false;
  }
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <n-input type="textarea" :value="state.json" style="height: 100%"></n-input>
  </q-modal>
</template>

<style scoped lang="scss"></style>
