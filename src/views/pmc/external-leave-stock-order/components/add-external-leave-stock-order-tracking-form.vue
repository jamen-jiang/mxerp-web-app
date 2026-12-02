<script lang="tsx" setup>
import { FormInst, FormRules } from 'naive-ui';
import EmployeeApi from '@/api/employee';
import { license } from '@/constants/license';
import { useDictionaryStore, useRefStore } from '@/store/modules';
import ExternalLeaveStockOrderApi from '@/api/external-leave-stock-order';
import WorkStepApi from '@/api/work-step';
defineOptions({ name: 'AddExternalLeaveStockOrderTrackingForm' });
const dictionaryStore = useDictionaryStore();
const refStore = useRefStore();
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 500,
    },
    form: {} as PMC.AddExternalLeaveStockOrderTrackingRequest,
    employees: [] as Array<BasicData.EmployeeResponse>,
    workSteps: [] as Array<BasicData.WorkStepResponse>,
    lastExternalLeaveStockOrderNumber: null as string | undefined | null,
    orderTrackingScanReasonDict: dictionaryStore.getItems('OrderTrackingScanReason'),
    scanQty: 0,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const numberRef = ref();
const rules = reactive<FormRules>({
  externalLeaveStockOrderNumber: [{ required: true, message: '请输入外部出库单号', trigger: 'blur' }],
  employeeId: [{ type: 'number', required: true, message: '请选择员工', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async () => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '工序录入';
  await init();
};
/** 加载基础数据,字典等 */
const init = async () => {
  await EmployeeApi.getBasicEmployees().then(res => {
    state.employees = res.data;
    state.employees.forEach(item => (item.disabled = !item.isEnable));
  });
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
  });
};
const keyupEnter = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(error => {
    if (!error) {
      if (state.form.workStepId && state.form.reason) {
        window.$message?.error('工序和原因只允许选择一个!');
        return;
      }
      if (!state.form.workStepId && !state.form.reason) {
        window.$message?.error('工序和原因不能同时为空!');
        return;
      }
      const externalLeaveStockOrderNumber = state.form.externalLeaveStockOrderNumber;
      ExternalLeaveStockOrderApi.addTracking(JSON.parse(JSON.stringify(state.form))).then(res => {
        if (res.isSuccess) {
          state.scanQty += 1;
          refStore.logViewRef.appendLog(`外部出库单:${externalLeaveStockOrderNumber}录入成功!`, true);
        }
      });
      state.lastExternalLeaveStockOrderNumber = state.form.externalLeaveStockOrderNumber;
      state.form.externalLeaveStockOrderNumber = '';
      numberRef.value.focus();
    }
  });
  //numberRef.value.clear();
};
const clearScanQty = () => {
  state.scanQty = 0;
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
      <n-popconfirm @positive-click="keyupEnter">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular" :licenses="license.ExternalLeaveStockOrder.System_ExternalLeaveStockOrder_AddTracking">录入</q-button>
        </template>
        是否录入?
      </n-popconfirm>
      <q-button type="danger" icon="fluent-backspace-24-regular" @click="clearScanQty">清空扫描数量</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="80px" @submit.native.prevent>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="员工条码" path="employeeId">
            <q-select
              :options="state.employees"
              v-model:value="state.form.employeeId"
              label-field="number"
              value-field="id"
              :render-label="(option: BasicData.EmployeeResponse) => `${option.number}(${option.name})`"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="工序" path="workStepId">
            <q-select
              :options="state.workSteps"
              v-model:value="state.form.workStepId"
              label-field="name"
              value-field="id"
              :render-label="(option: BasicData.WorkStepResponse) => `${option.sequence}.${option.name}`"
            />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="原因" path="reason">
            <q-select v-model:value="state.form.reason" :options="state.orderTrackingScanReasonDict" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="外部出库单号" path="externalLeaveStockOrderNumber">
            <n-input ref="numberRef" v-model:value="state.form.externalLeaveStockOrderNumber" placeholder="请输入外部出库单号" autocomplete="off" @keyup.enter="keyupEnter" />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="上一个外部出库单号">
            <n-input v-model:value="state.lastExternalLeaveStockOrderNumber" placeholder="" readonly />
          </n-form-item>
        </n-gi>
      </n-grid>
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="扫描数量">
            <n-input-number v-model:value="state.scanQty" placeholder="" readonly />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
