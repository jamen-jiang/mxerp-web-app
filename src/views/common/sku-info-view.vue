<script lang="tsx" setup>
import { reactive, onMounted } from 'vue';
import BasicApi from '@/api/basic';
import { QtyTypeEnum } from '@/enums';
defineOptions({ name: 'StockInfoView' });
const initData = () => {
  let data = {
    modal: {
      title: '二维表' as undefined | string,
      show: false,
      width: 800,
      height: 600,
    },
    form: {} as Base.SkuInfoViewRequest,
  };
  return data;
};
const skuInfoViewRef = ref();
const state = reactive(initData());
const field = computed(() => {
  if (state.form.qtyType == QtyTypeEnum.FreezeQty) return 'freezeQty';
  else if (state.form.qtyType == QtyTypeEnum.UpperLimitQty) return 'upperLimitQty';
  else if (state.form.qtyType == QtyTypeEnum.LowerLimitQty) return 'lowerLimitQty';
  else if (state.form.qtyType == QtyTypeEnum.EnterStockQty) return 'enterStockQty';
  else if (state.form.qtyType == QtyTypeEnum.LeaveStockQty) return 'leaveStockQty';
  else if (state.form.qtyType == QtyTypeEnum.PurchaseQty) return 'purchaseQty';
  else if (state.form.qtyType == QtyTypeEnum.ProfitQty) return 'profitQty';
  else if (state.form.qtyType == QtyTypeEnum.LossQty) return 'lossQty';
  else if (state.form.qtyType == QtyTypeEnum.DeductQty) return 'deductQty';
  else if (state.form.qtyType == QtyTypeEnum.CustomizedQty) return 'customizedQty';
  else if (state.form.qtyType == QtyTypeEnum.OweQty) return 'oweQty';
  else if (state.form.qtyType == QtyTypeEnum.ActualQty) return 'actualQty';
  else if (state.form.qtyType == QtyTypeEnum.ReversalQty) return 'reversalQty';
  else if (state.form.qtyType == QtyTypeEnum.PendingLeaveStockQty) return 'pendingLeaveStockQty';
  else if (state.form.qtyType == QtyTypeEnum.CanLeaveStockQty) return 'canLeaveStockQty';
  else return 'qty';
});
// 打开弹窗
const openDialog = async (form: Base.SkuInfoViewRequest) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.form = form;
};
const exportMaterialExcel = async () => {
  let stockInfos = !skuInfoViewRef.value.currentSkuInfos ? undefined : (JSON.parse(JSON.stringify(skuInfoViewRef.value.currentSkuInfos)) as Array<Base.SkuInfoResponse>);
  stockInfos?.forEach(item => {
    item.qty = item[field.value];
  });
  const request: Basic.ExportRangeExcelRequest = {
    productType: state.form.productType,
    skuInfos: stockInfos,
  };
  await BasicApi.exportRangeExcel(request);
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height" :is-scroll="false">
    <template #buttons>
      <q-button type="export" icon="fluent-expand-up-right-28-regular" @click="exportMaterialExcel">下载Excel</q-button>
    </template>
    <q-sku-info-view
      ref="skuInfoViewRef"
      :product-type="state.form.productType"
      :is-sales="state.form.isSales"
      :qty-type="state.form.qtyType"
      :sku-infos="state.form.skuInfos"
      :is-edit="false"
      height="100%"
    ></q-sku-info-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
