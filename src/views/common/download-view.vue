<script lang="tsx" setup>
import { AlovaGenericsType } from '@/alova/request/type';
import { Method, RespondedAlovaGenerics } from 'alova';
import { AxiosError, AxiosResponse } from 'axios';
import FileSaver from 'file-saver';
import { ProgressStatus } from 'naive-ui/es/progress';

defineOptions({ name: 'DownloadView' });

// 解析 Content-Disposition: 优先 filename*(RFC 5987), 回退 filename
const parseFileName = (disposition?: string) => {
  if (!disposition) return undefined;
  const extended = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
  const plain = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
  const code = (extended ?? plain)?.trim().replace(/^"|"$/g, '');
  if (!code) return undefined;
  try {
    return decodeURIComponent(code);
  } catch {
    return code;
  }
};

const initData = () => {
  let data = {
    title: '下载进度',
    show: false,
    width: 400,
    method: undefined as Method<RespondedAlovaGenerics<AlovaGenericsType, AxiosResponse<Blob, any>, unknown>> | undefined,
    blob: undefined as Blob | undefined,
    fileName: undefined as string | undefined,
    progress: {
      percentage: 0,
      downloading: true,
      status: 'default' as ProgressStatus,
    },
    timer: undefined as NodeJS.Timeout | undefined,
    errorMessage: undefined as string | undefined,
    offEvent: Function as () => void,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = (method: Method<RespondedAlovaGenerics<AlovaGenericsType, AxiosResponse<Blob, any>, unknown>>) => {
  Object.assign(state, initData());
  state.show = true;
  state.method = method;
  state.timer = setInterval(() => {
    if (state.progress.percentage >= 90) {
      clearInterval(state.timer);
      return;
    }
    state.progress.percentage = Math.round((state.progress.percentage + 1) * 100) / 100;
  }, 2000);
  state.offEvent = state.method.onDownload(event => {
    if (event.total < event.loaded) {
      state.offEvent();
      return;
    }
    // console.log('文件大小：', event.total);
    // console.log('已下载：', event.loaded);
    clearInterval(state.timer);
    const percentage = Math.round((event.loaded * 100) / event.total);
    if (state.progress.percentage < percentage) {
      state.progress.percentage = percentage;
    }
  });
  state.method
    .then(response => {
      if (!response) return;
      state.blob = new Blob([response.data], { type: response.headers['content-type']?.toString() });
      state.fileName = parseFileName(response.headers['content-disposition']?.toString());
      state.progress.downloading = false;
      FileSaver.saveAs(state.blob, state.fileName);
      state.progress.status = 'success';
      state.show = false;
    })
    .catch((error: AxiosError) => {
      errorDownload(error.message);
    });
};
const updateShow = (val: boolean) => {
  if (!val) {
    state.method?.abort();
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
