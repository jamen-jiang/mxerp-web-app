<script lang="tsx" setup>
import LeaveStockBatchApi from '@/api/leave-stock-batch';
import { FormInst, FormRules } from 'naive-ui';
import { $t } from '@/locales';
defineOptions({ name: 'GenerateLeaveStockOrderFromNumber' });
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 800,
    },
    form: { number: '' },
  };
  return data;
};
const state = reactive(initData());
const { rowKey, data, tableColumns, pagination, refresh, searchFormProps, form } = useTable<Warehouse.LeaveStockBatchDto, Base.PagedResultRequestDto>({
  rowKey: row => row.id ?? 0,
  tableColumns: [
    {
      key: 'key',
      title: () => $t('common.index'),
      align: 'center',
      width: 60,
      render: (_, index) => {
        return index + 1;
      },
    },
    {
      key: 'number',
      title: '出库批次号',
      align: 'center',
      width: 150,
      ellipsis: {
        tooltip: true,
      },
    },
    {
      key: 'qty',
      title: '扣账数量',
      width: 120,
      align: 'center',
    },
  ],
});
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  number: [{ required: true, message: '请输入出库批次号', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '扫描扣账';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {};
const save = async () => {
  if (!ruleFormRef.value) return;
  ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveStockBatchApi.generateLeaveStockOrderFromNumber(state.form.number).then(res => {
        window.$message?.success(`出库批次:${state.form.number}扣账成功!`);
        if (!data.value) {
          data.value = [];
        }
        data.value.unshift(res.data);
        state.form.number = '';
        numberRef.value.focus();
      });
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px" @submit.native.prevent>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="出库批次号" path="number">
            <n-input ref="numberRef" v-model:value="state.form.number" placeholder="请输入出库批次号" autocomplete="off" @keyup.enter="save" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <q-table :row-key="rowKey" :data="data" :columns="tableColumns" v-model:checked-row-keys="form.uniqueValues" :height="300" />
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
