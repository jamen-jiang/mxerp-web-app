<script lang="tsx" setup>
import FtpFileApi from '@/api/ftp-file';
import { FtpFolderEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules, UploadFileInfo } from 'naive-ui';
defineOptions({ name: 'ImportForm' });
const enumStore = useEnumStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 600,
    },
    ftpFolderDict: enumStore.getItems('FtpFolderEnum'),
    files: [] as Array<UploadFileInfo>,
    form: { path: FtpFolderEnum.Template } as File.FtpFileImportRequest,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  path: [{ required: true, message: '请选择文件夹', trigger: 'change' }],
});
// 打开弹窗
const openDialog = () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '上传文件';
};
// 关闭弹窗
// const closeDialog = () => {
//   state.modal.show = false;
// };
const save = async () => {
  if (state.files.length <= 0) {
    window.$message?.error('请选择要上传的文件!');
    return;
  }
  state.form.files = [];
  state.files.forEach(item => {
    state.form.files?.push(item.file!);
  });
  await FtpFileApi.import(state.form);
  emits('refresh');
};
const beforeUpload = (data: { file: UploadFileInfo; fileList: UploadFileInfo[] }) => {
  for (let i = 0; i < state.files.length; i++) {
    var item = state.files[i];
    if (item.file?.name == data.file.file?.name) {
      window.$message?.error(`文件名:${data.file.file?.name}已存在!`);
      return false;
    }
  }
  let size10M = (data.file.file?.size ?? 0) / 1024 / 1024 < 30;
  if (!size10M) {
    window.$message?.error(`文件名:${data.file.file?.name}大小不能超过30MB!`);
    return false;
  }
  return true;
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-contract-down-left-28-regular">上传</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="文件夹" path="path">
            <q-select v-model:value="state.form.path" :options="state.ftpFolderDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="选择文件">
            <n-upload multiple directory-dnd :default-upload="false" v-model:file-list="state.files" @before-upload="beforeUpload">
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
