<script lang="tsx" setup>
import FileSaver from 'file-saver';
import { ProgressStatus } from 'naive-ui/es/progress';
import type { DownloadTask, RequestError } from '@/ky';

defineOptions({ name: 'DownloadView' });

const initData = () => {
  const data = {
    title: '下载进度',
    show: false,
    width: 400,
    task: undefined as DownloadTask | undefined,
    blob: undefined as Blob | undefined,
    fileName: undefined as string | undefined,
    progress: {
      percentage: 0,
      downloading: true,
      status: 'default' as ProgressStatus,
    },
    timer: undefined as NodeJS.Timeout | undefined,
    errorMessage: undefined as string | undefined,
    offEvent: () => {},
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = (task: DownloadTask) => {
  Object.assign(state, initData());
  state.show = true;
  state.task = task;
  state.timer = setInterval(() => {
    if (state.progress.percentage >= 90) {
      clearInterval(state.timer);
      return;
    }
    state.progress.percentage = Math.round((state.progress.percentage + 1) * 100) / 100;
  }, 2000);
  state.offEvent = state.task.onDownload(event => {
    // fetch 拿不到总大小时 total 为 0, 无法计算百分比
    if (!event.total || event.total < event.loaded) {
      state.offEvent();
      return;
    }
    clearInterval(state.timer);
    const percentage = Math.round((event.loaded * 100) / event.total);
    if (state.progress.percentage < percentage) {
      state.progress.percentage = percentage;
    }
  });
  state.task
    .then(result => {
      state.blob = result.data;
      state.fileName = result.fileName;
      state.progress.downloading = false;
      FileSaver.saveAs(state.blob, state.fileName);
      state.progress.status = 'success';
      state.show = false;
    })
    .catch((error: RequestError) => {
      errorDownload(error.message);
    });
};
const updateShow = (val: boolean) => {
  if (!val) {
    state.task?.abort();
  }
};
const errorDownload = (errorMessage?: string) => {
  clearInterval(state.timer);
  //state.progress.status = 'error';
  //state.progress.percentage = 100;
  state.errorMessage = errorMessage;
  state.offEvent();
};
// 暴露变量
defineExpose({
  openDialog,
});

onMounted(() => {});
</script>

<template>
  <q-modal v-model:show="state.show" :title="state.title" :width="state.width" @update-show="updateShow" :draggable="false" :show-fullscreen="false">
    <!-- <template #buttons>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" :disabled="state.download.downloading" @click="save">下载</q-button>
    </template> -->
    <n-result v-if="state.errorMessage && state.show" status="error" :description="state.errorMessage"></n-result>
    <n-progress
      v-else
      :status="state.progress.status"
      type="line"
      :percentage="state.progress.percentage"
      :processing="state.progress.downloading"
      indicator-placement="inside"
      :height="25"
      :border-radius="4"
      :fill-border-radius="0"
    />
  </q-modal>
</template>

<style scoped lang="scss"></style>
