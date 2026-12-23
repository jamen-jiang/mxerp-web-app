<script lang="tsx" setup>
import { QtyTypeEnum } from '@/enums';
import { useEnumStore } from '@/store/modules';
import { FormInst, FormRules } from 'naive-ui';
import { $t } from '@/locales';
import PurchaseBatchItemApi from '@/api/purchase-batch-item';
defineOptions({ name: 'ExportDetailSummaryForm' });
const enumStore = useEnumStore();
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 400,
    },
    uniqueKeys: [] as Array<string>,
    qtyType: QtyTypeEnum.Qty,
    qtyTypeDict: enumStore
      .getItems('QtyTypeEnum')
      ?.filter(
        item =>
          item.value == QtyTypeEnum.Qty ||
          item.value == QtyTypeEnum.LeaveStockQty ||
          item.value == QtyTypeEnum.PendingLeaveStockQty ||
          item.value == QtyTypeEnum.CanLeaveStockQty ||
          item.value == QtyTypeEnum.OweQty
      ),
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  qtyType: [{ required: true, message: '请选择类型', trigger: 'change' }],
});
// 打开弹窗
const openDialog = async (uniqueKeys: Array<string>) => {
  Object.assign(state, initData());
  state.uniqueKeys = uniqueKeys;
  state.qtyType = QtyTypeEnum.Qty;
  state.modal.show = true;
  state.modal.title = '导出明细汇总';
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const exportExcel = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      PurchaseBatchItemApi.exportDetailSummary(state.uniqueKeys, state.qtyType);
      closeDialog();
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
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportExcel()">{{ $t('common.export') }}</q-button>
    </template>
    <n-form ref="ruleFormRef" :model="state" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="类型">
            <q-select :options="state.qtyTypeDict" clearable v-model:value="state.qtyType" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
  </q-modal>
</template>

<style scoped lang="scss"></style>
