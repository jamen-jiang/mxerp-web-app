<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import { print } from '@/utils/print';
import dayjs from 'dayjs';
import { $t } from '@/locales';
import LeaveWarehouseOrderApi from '@/api/leave-warehouse-order';
import CustomerGroupApi from '@/api/customer-group';
defineOptions({ name: 'ExportForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 300,
    },
    month: dayjs(new Date()).format('YYYY-MM'),
    customerGroupId: undefined as number | undefined,
    customerGroups: [] as BasicData.CustomerGroupDto[],
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  month: [{ required: true, message: '请输入月份', trigger: 'blur' }],
  customerGroupId: [{ type: 'number', required: true, message: '请选择客户组', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '对账单打印或导出';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {
  await CustomerGroupApi.getBasicCustomerGroups().then(res => {
    state.customerGroups = res.data;
  });
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const exportStatementBillExcelReport = async (isShowTitle?: boolean) => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveWarehouseOrderApi.exportStatementBillExcelReport(state.month, state.customerGroupId ?? 0, isShowTitle ?? false);
    }
  });
};
const billPrint = async (isShowTitle?: boolean) => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      LeaveWarehouseOrderApi.exportStatementBill(state.month, state.customerGroupId ?? 0, isShowTitle ?? false).then(res => {
        print(res);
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
      <n-popconfirm :show-icon="false" positive-text="是" negative-text="否" @positive-click="exportStatementBillExcelReport(true)" @negative-click="exportStatementBillExcelReport()">
        <template #trigger>
          <q-button type="export" icon="fluent-expand-up-right-28-regular">{{ $t('common.export') }}</q-button>
        </template>
        是否显示公司名称上款
      </n-popconfirm>
      <n-popconfirm :show-icon="false" positive-text="是" negative-text="否" @positive-click="billPrint(true)" @negative-click="billPrint()">
        <template #trigger>
          <q-button type="print" icon="fluent-print-48-regular">打印</q-button>
        </template>
        是否显示公司名称上款
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="月份" path="month">
            <n-date-picker v-model:formatted-value="state.month" type="month" clearable />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="客户组" path="customerGroupId">
            <q-select
              :options="state.customerGroups"
              v-model:value="state.customerGroupId"
              value-field="id"
              label-field="code"
              placeholder="请选择客户组"
              :render-label="(option: BasicData.CustomerGroupDto) => `${option.code}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
