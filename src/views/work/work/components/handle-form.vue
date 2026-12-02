<script lang="tsx" setup>
import WorkApi from '@/api/work';
import { UserTaskStatusEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'HandleForm' });
const enumStore = useEnumStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  return {
    modal: {
      show: false,
      width: 400,
      height: 300,
    },
    workflowId: '' as string,
    status: undefined as UserTaskStatusEnum | undefined,
    remark: undefined as string | undefined,
    userTaskStatusDict: enumStore.getItems('UserTaskStatusEnum'),
  };
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  status: [{ required: true, message: '请选择动作', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (workflowId: string) => {
  Object.assign(state, initData());
  state.workflowId = workflowId;
  state.modal.show = true;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      await WorkApi.handle(state.workflowId, state.status ?? '', state.remark).then(() => {
        //signalRStore.on(state.workflowId, () => emits('refresh'));
        window.$message?.success('操作成功!');
        closeDialog();
        emits('refresh');
      });
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
  closeDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal title="处理" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save()">
        <template #trigger>
          <q-button type="error" icon="fluent-mail-inbox-checkmark-24-regular">处理</q-button>
        </template>
        {{ `是否处理?` }}
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-form-item-gi :span="24" label="动作" path="status">
          <n-radio-group v-model:value="state.status" name="radiogroup">
            <n-space>
              <n-radio v-for="item in state.userTaskStatusDict" :key="item.value" :value="item.value">
                {{ item.label }}
              </n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item-gi>
        <n-form-item-gi :span="24" label="备注" path="remark">
          <n-input v-model:value="state.remark" type="textarea" />
        </n-form-item-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
