<script lang="tsx" setup>
import RetailOrderApi from '@/api/retail-order';
import { UploadFileInfo } from 'naive-ui';
import { $t } from '@/locales';
defineOptions({ name: 'ImportForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    files: [] as Array<UploadFileInfo>,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.title = '散镜订单导入';
  state.modal.show = true;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (state.files.length <= 0) {
    window.$message?.error('请选择文件!');
    return;
  }
  const file = state.files[0].file!;
  await RetailOrderApi.import(file);
  emits('refresh');
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="import" icon="fluent-contract-down-left-28-regular">{{ $t('common.import') }}</q-button>
        </template>
        是否导入?
      </n-popconfirm>
    </template>
    <n-form label-width="110px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="选择文件">
            <n-upload directory-dnd :default-upload="false" :max="1" v-model:file-list="state.files">
              <n-upload-dragger>
                <n-text style="font-size: 16px">点击或者拖动文件到该区域来上传</n-text>
              </n-upload-dragger>
            </n-upload>
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
