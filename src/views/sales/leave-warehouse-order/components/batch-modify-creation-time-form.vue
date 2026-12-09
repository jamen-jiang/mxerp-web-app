<script lang="tsx" setup>
import LeaveWarehouseOrderApi from '@/api/leave-warehouse-order';
import { license } from '@/constants/license';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'BatchModifyCreationTimeForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    ids: [] as Array<number>,
    creationTime: new Date(),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  creationTime: [{ type: 'date', required: true, message: '请输入创建时间', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (ids: Array<number>) => {
  Object.assign(state, initData());
  state.ids = ids;
  state.modal.show = true;
  state.modal.title = '批量更新创建时间';
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveWarehouseOrderApi.batchModifyCreationTime(state.ids, state.creationTime).then(() => {
        window.$message?.success('批量更新成功!');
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
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save()">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="license.LeaveWarehouseOrder.System_LeaveWarehouseOrder_BatchModifyCreationTime">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="创建时间" path="creationTime">
            <q-single-date-picker v-model:date="state.creationTime" placeholder="请输入创建时间" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
