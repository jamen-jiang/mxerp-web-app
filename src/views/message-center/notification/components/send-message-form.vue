<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import { useDictionaryStore } from '@/store/modules';
import NotificationApi from '@/api/notification';
defineOptions({ name: 'RetailOrderTrackingForm' });
const dictionaryStore = useDictionaryStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    id: 1,
    message: '',
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  id: [{ type: 'number', required: true, message: '请输入id', trigger: 'blur' }],
  message: [{ required: true, message: '请输入消息', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '发送消息';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {};
const send = async () => {
  await NotificationApi.sendMessage(state.id, state.message);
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
      <q-button type="danger" icon="fluent:mail-48-regular" @click="send">发送</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="80px" @submit.native.prevent>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="Id" path="id">
            <n-input-number v-model:value="state.id" />
          </n-form-item>
          <n-form-item label="消息" path="message">
            <n-input v-model:value="state.message" type="textarea" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
