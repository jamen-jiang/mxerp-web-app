<script lang="tsx" setup>
import BasicApi from '@/api/basic';
import BulkOrderApi from '@/api/bulk-order';
import SalesSpuApi from '@/api/sales-spu';
import StockApi from '@/api/stock';
import { license } from '@/constants/license';
import { FormInst, FormRules } from 'naive-ui';
defineOptions({ name: 'GeneratLeaveStockBatchForm' });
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
    purchaseBatchs: [] as Array<Purchase.PurchaseBatchResponse>,
    salesSpu: {} as BasicData.SalesSpuResponse,
    skus: [] as Array<Base.BasicSkuResponse>,
  };
  return data;
};
const state = reactive(initData());
const skuInfoViewRef = ref();
const ruleFormRef = ref<FormInst>();
const rules = reactive<FormRules>({
  purchaseBatchId: [{ type: 'number', required: true, message: '请选择采购批次', trigger: 'change' }],
  remark: [{ required: true, message: '请输入备注', trigger: 'blur' }],
});
// 打开弹窗
const openDialog = async (productType: string, bulkOrderItem: Sales.BulkOrderItemQueryResponse, purchaseBatchs: Array<Purchase.PurchaseBatchResponse>) => {
  Object.assign(state, initData());
  state.modal.show = true;
  state.modal.title = '添加出库批次';
  state.productType = productType;
  state.bulkOrderItem = bulkOrderItem;
  state.purchaseBatchs = purchaseBatchs;
  state.form.bulkOrderId = bulkOrderItem.bulkOrderId;
  state.form.bulkOrderItemId = bulkOrderItem.id;
  await init();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      let otherQty = skuInfos
        .filter(x => (x.spuId != salesSpuAssignItem.spuId || x.warehouseId != salesSpuAssignItem.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
        .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      let alreadyQty = item.pendingLeaveStockQty ?? 0; //+ (item.pendingPurchaseQty ?? 0);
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
  BulkOrderApi.generateLeaveStockBatch(state.form).then(() => {
    emits('refresh');
  });
};
const autoAssign = async () => {
  window.$loading?.show();
  let skuInfos: Array<Base.SkuInfoResponse> = [];
  for (let salesSpuAssignItem of state.salesSpu.salesSpuAssignItems ?? []) {
    for (let item of state.bulkOrderItem.skuInfos ?? []) {
      let sku = state.skus.find(x => x.spuId == salesSpuAssignItem.spuId && JSON.stringify(x.keyAttributes) == JSON.stringify(item.skuAttributes));
      if (!sku) {
        continue;
      }
      const { data: stock } = await StockApi.detail(state.salesSpu.productType ?? '', sku.skuId ?? 0, salesSpuAssignItem.warehouseId ?? 0);
      let otherQty = skuInfos
        .filter(x => x.warehouseId == salesSpuAssignItem.warehouseId && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
        .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      // +
      // state.form.skuInfos
      //   .filter(x => x.warehouseId == salesSpuAssignItem.warehouseId && JSON.stringify(x.skuAttributes) == JSON.stringify(sku.keyAttributes))
      //   .reduce((sum, row) => sum + (row.qty ?? 0), 0);
      let alreadyQty = item.pendingLeaveStockQty ?? 0; //+ (item.pendingPurchaseQty ?? 0);
      let noAssignQty = (item.oweQty ?? 0) - otherQty - alreadyQty;
      let skuInfo: Base.SkuInfoResponse = {
        spuId: sku.spuId,
        skuId: sku.skuId,
        warehouseId: salesSpuAssignItem.warehouseId,
        skuAttributes: item.skuAttributes,
        otherAttributes: item.otherAttributes,
        qty: null,
      };
      if (stock && noAssignQty > 0) {
        let qty = (stock.actualQty ?? 0) - noAssignQty;
        if (qty >= 0) {
          skuInfo.qty = noAssignQty;
        } else if ((stock.actualQty ?? 0) > 0) {
          skuInfo.qty = stock.actualQty;
        }
      }
      skuInfos.push(skuInfo);
    }
  }
  state.form.skuInfos = skuInfos;
  window.$loading?.hide();
};
watch(
  () => state.form.skuInfos,
  () => {
    let skuInfos = state.form.skuInfos.filter(x => x.spuId == skuInfoViewRef.value.spuId && x.warehouseId == skuInfoViewRef.value.warehouseId);
    skuInfos.forEach(skuInfo => {
      let otherSkuInfo = state.form.skuInfos.find(x => (x.spuId != skuInfo.spuId || x.warehouseId != skuInfo.warehouseId) && JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes));
      let currentSkuInfo = state.bulkOrderItem.skuInfos?.find(x => JSON.stringify(x.skuAttributes) == JSON.stringify(skuInfo.skuAttributes));
      let noAssignQty = (currentSkuInfo?.oweQty ?? 0) - (currentSkuInfo?.pendingLeaveStockQty ?? 0); //- (currentSkuInfo?.pendingPurchaseQty ?? 0);
      var qty = noAssignQty - (skuInfo.qty ?? 0);
      if (qty < 0) {
        skuInfo.qty = noAssignQty;
      }
      qty = qty < 0 ? 0 : qty;
      if (otherSkuInfo) {
        otherSkuInfo.qty = qty;
      }
      // else {
      //   skuInfo.qty = (skuInfo.qty ?? 0) + qty;
      // }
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
const purchaseBatchChange = (val?: number | null) => {
  const purchaseBatch = state.purchaseBatchs.find(x => x.id == val);
  state.form.remark = purchaseBatch?.purchaseOrderNumber;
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
      <n-popconfirm @positive-click="autoAssign">
        <template #trigger>
          <q-button type="success" icon="fluent-elevator-48-regular">自动分配</q-button>
        </template>
        是否自动分配?
      </n-popconfirm>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="success" icon="fluent-mail-inbox-checkmark-24-regular" :licenses="license.LeaveStockBatch.System_LeaveStockBatch_Add">添加</q-button>
        </template>
        是否添加?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="140px">
      <n-grid :x-gap="10">
        <n-gi :span="24">
          <n-form-item label="采购批次" path="purchaseBatchId">
            <q-select
              :options="state.purchaseBatchs"
              v-model:value="state.form.purchaseBatchId"
              value-field="id"
              label-field="number"
              @update:value="purchaseBatchChange"
              :render-label="(option: Purchase.PurchaseBatchResponse) => `${option.number}`"
            />
          </n-form-item>
        </n-gi>
        <n-gi :span="24">
          <n-form-item label="备注" path="remark">
            <n-input v-model:value="state.form.remark" disabled />
          </n-form-item>
        </n-gi>
      </n-grid>
    </n-form>
    <q-sku-info-view ref="skuInfoViewRef" :product-type="state.productType" v-model:sku-infos="state.form.skuInfos" is-edit :has-tab-event="false"></q-sku-info-view>
  </q-modal>
</template>

<style scoped lang="scss"></style>
