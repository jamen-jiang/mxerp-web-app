<script lang="ts" setup>
import AttachmentApi from '@/api/attachment';
import { $t } from '@/locales';
defineOptions({ name: 'ImageView' });
const attachmentUrl = import.meta.env.VITE_ATTACHMENT_URL;
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
    },
    attachments: [] as Array<Attachment.AttachmentResponse> | undefined,
  };
  return data;
};
const state = reactive(initData());
// 打开弹窗
const openDialog = async (attachmentIds: Array<number>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = $t('common.show');
  await AttachmentApi.get(attachmentIds).then(res => {
    state.attachments = res.data;
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <n-image-group v-if="state.attachments && state.attachments.length > 0">
      <n-flex>
        <n-image width="100" object-fit="contain" v-for="item in state.attachments" :src="`${attachmentUrl}${item.savePath}`" />
      </n-flex>
    </n-image-group>
    <n-alert :show-icon="false" v-else>暂无图片</n-alert>
  </q-modal>
</template>

<style scoped lang="scss"></style>
