<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import BulkOrderApi from '@/api/bulk-order';
import SalesSpuApi from '@/api/sales-spu';
import { license } from '@/constants/license';
defineOptions({ name: 'GeneratPurchaseBatchForm' });
// 定义子组件向父组件传值/事件
const emits = defineEmits(['refresh']);
const initData = () => {
  let data = {
    form: { skuInfos: [] } as Sales.GenerateBatchFromBulkOrder,
    modal: {
      title: '',
      show: false,
      width: 800,
      height: 600,
    },
    productType: undefined as string | undefined,
    bulkOrderItem: {} as Sales.BulkOrderItemQueryResponse,
    salesSpu: {} as BasicData.SalesSpuResponse,
    skus: [] as Array<Base.BasicSkuResponse>,
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRef = ref();
// 打开弹窗
const openDialog = async (productType: string, bulkOrderItem: Sales.BulkOrderItemQueryResponse) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '添加采购批次';
  state.productType = productType;
  state.bulkOrderItem = bulkOrderItem;
  state.form.bulkOrderId = bulkOrderItem.bulkOrderId;
  state.form.bulkOrderItemId = bulkOrderItem.id;
  await init();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      let otherQty = skuInfos
        .filter(x => x.warehouseId == salesSpuAssignItem.warehouseId && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
        .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      let alreadyQty = (item.pendingLeaveStockQty ?? 0) + (item.pendingPurchaseQty ?? 0) + (item.purchaseQty ?? 0);
      let noAssignQty = (item.oweQty ?? 0) - otherQty - alreadyQty;
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
        qty: null,
      };
      if (noAssignQty > 0) {
        skuInfo.qty = noAssignQty;
      }
      skuInfos.push(skuInfo);
    }
  }
  state.form.skuInfos = skuInfos;
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const save = async () => {
  closeDialog();
  BulkOrderApi.generatePurchaseBatch(state.form).then(() => {
    emits('refresh');
  });
};
// const autoAssign = async () => {
//   await BulkOrderApi.getAutomaticAssignLeaveStockSkuInfos(state.form.bulkOrderId ?? 0, state.form.bulkOrderItemId ?? 0).then(res => {
//     state.form.skuInfos = res.data;
//   });
// };
watch(
  () => state.form.skuInfos,
  () => {
    let skuInfos = state.form.skuInfos.filter(x => x.spuId == skuInfoViewRef.value.spuId && x.warehouseId == skuInfoViewRef.value.warehouseId);
    skuInfos.forEach(skuInfo => {
      let otherSkuInfo = state.form.skuInfos.find(
        x => (x.spuId != skuInfoViewRef.value.spuId || x.warehouseId != skuInfoViewRef.value.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes)
      );
      let currentSkuInfo = state.bulkOrderItem.skuInfos?.find(x => JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes));
      let noAssignQty = (currentSkuInfo?.oweQty ?? 0) - (currentSkuInfo?.pendingLeaveStockQty ?? 0) - (currentSkuInfo?.pendingPurchaseQty ?? 0) - (currentSkuInfo?.purchaseQty ?? 0);
      var qty = noAssignQty - (skuInfo.qty ?? 0);
      if (qty < 0) {
        skuInfo.qty = noAssignQty;
      }
      if (otherSkuInfo) {
        otherSkuInfo.qty = qty < 0 ? 0 : qty;
      }
      skuInfo.otherAttributes = currentSkuInfo?.otherAttributes;
    });
  },
  { deep: true }
);
/** 加载基础数据,字典等 */
const init = async () => {
  await SalesSpuApi.detail(state.bulkOrderItem.salesSpuId ?? 0).then(async res => {
    state.salesSpu = res.data;
    for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
      await BasicApi.getSkus(undefined, salesSpuAssignItem.spuId).then(res => {
        state.skus.push(...res.data);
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
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width" :height="state.modal.height">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.PurchaseBatch.System_PurchaseBatch_Add">添加</q-button>
        </template>
        是否添加?
      </n-popconfirm>
    </template>
    <!-- <n-form ref="ruleFormRef" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="12">
          <n-form-item label="销售产品代码">
            <n-input disabled :value="state.bulkOrderItem.salesSpuCode" placeholder="" />
          </n-form-item>
        </n-gi>
        <n-gi :span="12">
          <n-form-item label="销售产品名称">
            <n-input disabled :value="state.bulkOrderItem.salesSpuName" placeholder="" />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form> -->
    <q-sku-info-view ref="skuInfoViewRef" :product-type="state.productType" v-model:sku-infos="state.form.skuInfos" is-edit :has-tab-event="false"></q-sku-info-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
