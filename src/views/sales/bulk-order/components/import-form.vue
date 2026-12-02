<script lang="tsx" setup>
import BulkOrderApi from '@/api/bulk-order';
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
    productType: '',
    files: [] as Array<UploadFileInfo>,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async (productType: string) => {
  Object.assign(state, initData());
  state.modal.title = '批量订单导入';
  state.modal.show = true;
  state.productType = productType;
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
  let files: Array<File> = [];
  state.files.forEach(item => {
    files.push(item.file!);
  });
  BulkOrderApi.import(state.productType, files).then(() => {
    window.$message?.success('导入成功!');
    emits('refresh');
  });
};
const beforeUpload = (data: { file: UploadFileInfo; fileList: UploadFileInfo[] }) => {
  for (let i = 0; i < state.files.length; i++) {
    var item = state.files[i];
    if (item.file?.name == data.file.file?.name) {
      window.$message?.error(`文件名:${data.file.file?.name}已存在!`);
      return false;
    }
  }
  if (data.file.file?.type == 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || data.file.file?.type == 'application/vnd.ms-excel') {
    let size10M = data.file.file?.size / 1024 / 1024 < 30;
    if (!size10M) {
      window.$message?.error(`文件名:${data.file.file?.name}大小不能超过30MB!`);
      return false;
    }
    return true;
  }
  window.$message?.error('只能上传Excel文件，请重新上传!');
  return false;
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
            <n-upload multiple directory-dnd :default-upload="false" accept=".xls,.xlsx" v-model:file-list="state.files" @before-upload="beforeUpload">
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
