<script lang="tsx" setup>
import { UploadFileInfo } from 'naive-ui';
import { useRefStore } from '@/store/modules';
import { importFormProps } from './types';
defineOptions({ name: 'ImportForm' });
const props = defineProps(importFormProps);
const refStore = useRefStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  return {
    modal: {
      show: false,
      width: 600,
      height: 500,
    },
    files: [] as Array<UploadFileInfo>,
  };
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const exportTemplate = async () => {
  //EmployeeApi.exportTemplate();
  if (props.export) props.export();
};
const save = async () => {
  if (state.files.length <= 0) {
    window.$message?.error('请选择文件!');
    return;
  }
  if (props.import) {
    await props.import(state.files[0].file!).then(res => {
      res.data?.forEach(item => {
        refStore.logViewRef.appendLog(item.message, item.isSuccess);
      });
      emits('refresh');
      closeDialog();
    });
  }
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportTemplate" v-if="props.export">导出模版</q-button>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="import" icon="fluent-contract-down-left-28-regular">{{ buttonName }}</q-button>
        </template>
        是否{{ buttonName }}?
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
