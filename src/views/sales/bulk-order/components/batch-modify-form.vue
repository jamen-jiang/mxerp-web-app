<script lang="tsx" setup>
import BulkOrderApi from '@/api/bulk-order';
import { license } from '@/constants/license';
import { useDictionaryStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'BatchModifyForm' });
const dictionaryStore = useDictionaryStore();
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    form: {} as Sales.BatchModifyBulkOrder,
    transportWayDict: dictionaryStore.getItems('TransportWay'),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  deliveryOn: [{ type: 'date', required: true, message: '请输入时间', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (ids: Array<number>) => {
  Object.assign(state, initData());
  state.form.ids = ids;
  state.modal.show = true;
  state.modal.title = '批量更新';
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      debugger;
      BulkOrderApi.batchModify(state.form).then(() => {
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
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="license.BulkOrder.System_BulkOrder_BatchModify">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="运输方式" path="transportWay">
            <q-select clearable v-model:value="state.form.transportWay" :options="state.transportWayDict" />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="预出货时间" path="deliveryOn">
            <q-single-date-picker v-model:date="state.form.deliveryOn" placeholder="请输入预出货时间" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
